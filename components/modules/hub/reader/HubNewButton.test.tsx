import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HubNewButton } from "./HubNewButton";

const renderButton = (canNews: boolean, canHandbook: boolean) => {
  const onNewPost = jest.fn();
  const onNewPage = jest.fn();
  const view = render(<HubNewButton canNews={canNews} canHandbook={canHandbook} onNewPost={onNewPost} onNewPage={onNewPage} />);
  return { onNewPost, onNewPage, view };
};

describe("HubNewButton", () => {
  it("offers both kinds from one menu to someone who may write both", async () => {
    const { onNewPage } = renderButton(true, true);
    await userEvent.click(screen.getByRole("button", { name: "New" }));
    expect(await screen.findByRole("menuitem", { name: /News post/ })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("menuitem", { name: /Handbook page/ }));
    expect(onNewPage).toHaveBeenCalledTimes(1);
  });

  it("is a plain button for the one kind someone may write", async () => {
    const { onNewPost } = renderButton(true, false);
    await userEvent.click(screen.getByRole("button", { name: "New post" }));
    expect(onNewPost).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "New" })).not.toBeInTheDocument();
  });

  it("is a New page button for a handbook editor", () => {
    renderButton(false, true);
    expect(screen.getByRole("button", { name: "New page" })).toBeInTheDocument();
  });

  it("is not there for someone who may write neither", () => {
    const { view } = renderButton(false, false);
    expect(view.container).toBeEmptyDOMElement();
  });
});
