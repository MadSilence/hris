import {
  InternalApiClient,
  sessionNavigation,
} from "@/components/clients/apiClient/internalApiClient";
import { BackendUnavailableError, ForbiddenError, NotFoundError, RequestTimeoutError, UnauthorizedError } from "@/components/clients/exceptions";

// jsdom refuses to touch window.location, so the redirect is observed on the wrapper the client calls.
let assign: jest.SpyInstance;

function mockLocation(pathname: string) {
  window.history.replaceState({}, "", pathname);
  assign.mockClear();
  return assign;
}

function jsonResponse(status: number, body: unknown = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: new Headers({ "content-type": "application/json" }),
    json: async () => body,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

describe("InternalApiClient", () => {
  let client: InternalApiClient;
  let fetchMock: jest.Mock;

  beforeEach(() => {
    jest.useFakeTimers();
    assign = jest.spyOn(sessionNavigation, "redirectToLogin").mockImplementation(() => {});
    client = new InternalApiClient("");
    fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
    assign.mockRestore();
  });

  it("returns parsed JSON on success", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { id: "42" }));
    await expect(client.get<{ id: string }>("/things")).resolves.toEqual({ id: "42" });
  });

  it("turns a request that got no answer into the unreachable-server error, not the browser's words", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    await expect(client.get("/x")).rejects.toBeInstanceOf(BackendUnavailableError);
    await expect(client.fetch("/x")).rejects.toMatchObject({ code: "E00503" });
  });

  it("gives a read a time limit and says it ran out, but not a search sent as a POST or a write", async () => {
    fetchMock.mockRejectedValueOnce(new DOMException("timed out", "TimeoutError"));
    await expect(client.get("/things")).rejects.toBeInstanceOf(RequestTimeoutError);
    expect(fetchMock.mock.calls[0][1].signal).toBeDefined();

    fetchMock.mockResolvedValue(jsonResponse(200));
    await client.query("/things/search", {});
    await client.put("/things/1", {});
    expect(fetchMock.mock.calls[1][1].signal).toBeUndefined();
    expect(fetchMock.mock.calls[2][1].signal).toBeUndefined();
  });

  it("maps 404 and 403 to their own errors", async () => {
    mockLocation("/settings");
    fetchMock.mockResolvedValueOnce(jsonResponse(404));
    await expect(client.get("/things")).rejects.toBeInstanceOf(NotFoundError);

    fetchMock.mockResolvedValueOnce(jsonResponse(403, { message: "nope" }));
    await expect(client.post("/things")).rejects.toBeInstanceOf(ForbiddenError);
  });

  // The card a refused write puts on screen reads the refusal's own code, not the generic E00403.
  it("announces a refused write with its code", async () => {
    mockLocation("/organization/people/1");
    const announced: unknown[] = [];
    const listener = (e: Event) => announced.push((e as CustomEvent).detail);
    window.addEventListener("hris:forbidden", listener);
    fetchMock.mockResolvedValueOnce(jsonResponse(403, { code: "U00037", message: "Only a System owner…" }));

    await expect(client.post("/auth/impersonate/start")).rejects.toBeInstanceOf(ForbiddenError);

    window.removeEventListener("hris:forbidden", listener);
    expect(announced).toHaveLength(1);
    expect(announced[0]).toBeInstanceOf(ForbiddenError);
    expect((announced[0] as ForbiddenError).code).toBe("U00037");
  });

  // A search the reader may not make fails where its answer was going to be, not over the whole page.
  it("does not announce a refused read that is sent as a POST", async () => {
    mockLocation("/reports");
    const listener = jest.fn();
    window.addEventListener("hris:forbidden", listener);
    fetchMock.mockResolvedValueOnce(jsonResponse(403, { code: "E00403" }));

    await expect(client.query("/reports/run", { definition: {} })).rejects.toBeInstanceOf(ForbiddenError);

    window.removeEventListener("hris:forbidden", listener);
    expect(fetchMock).toHaveBeenCalledWith("/api/reports/run", expect.objectContaining({ method: "POST" }));
    expect(listener).not.toHaveBeenCalled();
  });

  it("reads the request id from the body when no header carries it", async () => {
    mockLocation("/settings");
    fetchMock.mockResolvedValueOnce(jsonResponse(500, { code: "E00000", requestId: "req-7" }));
    await expect(client.get("/things")).rejects.toMatchObject({ requestId: "req-7" });
  });

  // An expired access token is not a dead session.
  it("renews the session on 401 and replays the request", async () => {
    const assign = mockLocation("/settings/general/departments");
    fetchMock
      .mockResolvedValueOnce(jsonResponse(401)) // expired access token
      .mockResolvedValueOnce(jsonResponse(200, { ok: true })) // refresh
      .mockResolvedValueOnce(jsonResponse(200, { id: "42" })); // the replay

    await expect(client.get<{ id: string }>("/things")).resolves.toEqual({ id: "42" });

    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "/api/auth/refresh",
      expect.objectContaining({ method: "POST" }),
    );
    expect(assign).not.toHaveBeenCalled();
  });

  // Rotating perm-hash leaves in-flight requests holding the previous token; they 401 while the session is fine.
  it("does not redirect on 401 when the session probe says the session is alive", async () => {
    const assign = mockLocation("/settings/general/departments");
    fetchMock
      .mockResolvedValueOnce(jsonResponse(401, { code: "PERM_HASH_MISMATCH" })) // stale request
      .mockResolvedValueOnce(jsonResponse(401)) // renewal is not the answer here
      .mockResolvedValueOnce(jsonResponse(200, { id: "me" })); // probe: session is fine

    await expect(client.get("/departments/tree")).rejects.toBeInstanceOf(UnauthorizedError);

    expect(assign).not.toHaveBeenCalled();
  });

  /** The probe must reach Java: a route that only decodes the cookie on the Next server answers "alive" for any cookie. */
  it("probes a route that actually asks the backend", async () => {
    mockLocation("/settings/general/departments");
    fetchMock
      .mockResolvedValueOnce(jsonResponse(401))
      .mockResolvedValueOnce(jsonResponse(401))
      .mockResolvedValueOnce(jsonResponse(200, {}));

    await expect(client.get("/departments/tree")).rejects.toBeInstanceOf(UnauthorizedError);

    expect(fetchMock).toHaveBeenNthCalledWith(3, "/api/me/access", expect.any(Object));
  });

  // A 304 is the probe's normal answer once useAccess has warmed its ETag; it means the session is fine.
  it("treats a 304 from the probe as a live session", async () => {
    const assign = mockLocation("/settings/general/departments");
    fetchMock
      .mockResolvedValueOnce(jsonResponse(401))
      .mockResolvedValueOnce(jsonResponse(401))
      .mockResolvedValueOnce(jsonResponse(304));

    await expect(client.get("/departments/tree")).rejects.toBeInstanceOf(UnauthorizedError);

    expect(assign).not.toHaveBeenCalled();
  });

  it("redirects to /login when neither the renewal nor the probe helps", async () => {
    const assign = mockLocation("/settings/general/departments");
    fetchMock
      .mockResolvedValueOnce(jsonResponse(401))
      .mockResolvedValueOnce(jsonResponse(401)) // refresh: the token is gone too
      .mockResolvedValueOnce(jsonResponse(401)); // probe fails too

    await expect(client.get("/departments/tree")).rejects.toBeInstanceOf(UnauthorizedError);

    expect(assign).toHaveBeenCalled();
  });

  it("never redirects or renews while already on the login page", async () => {
    const assign = mockLocation("/login");
    fetchMock.mockResolvedValueOnce(jsonResponse(401));

    await expect(client.post("/auth/login")).rejects.toBeInstanceOf(UnauthorizedError);

    expect(fetchMock).toHaveBeenCalledTimes(1); // no renewal, no probe
    expect(assign).not.toHaveBeenCalled();
  });
});
