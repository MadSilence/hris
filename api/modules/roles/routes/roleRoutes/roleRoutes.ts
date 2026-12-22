import { NextResponse } from "next/server";
import { formatOf, streamBinary } from "@/api/utils/exportResponse";
import { BadRequestError } from "@/components/clients/exceptions";
import { setSessionCookies } from "@/api/modules/auth/services/sessionCookies";
import type { UpdateRolePermissionsRequest } from "@/api/modules/roles/dto/RolePermissionsDTO";
import type { UpdateRoleFieldAccessRequest } from "@/api/modules/roles/dto/RoleFieldAccessDTO";
import type {HrisApiRolesService} from "@/api/modules/roles/services/hrisRolesService";
import {hrisApiRolesService} from "@/api/modules/roles/services/hrisRolesService";

export class RoleRoutes {
    private readonly hrisApiRolesService: HrisApiRolesService;

    public constructor(service: HrisApiRolesService) {
        this.hrisApiRolesService = service;
    }

    public async getRoles() {
        const roles = await this.hrisApiRolesService.getRoles();

        return Response.json(roles);
    }

    public async getRoleDeleteImpact(roleId: string) {
        const impact = await this.hrisApiRolesService.getRoleDeleteImpact(roleId);

        return Response.json(impact);
    }

    public async getRoleRestoreImpact(roleId: string) {
        return Response.json(await this.hrisApiRolesService.getRoleRestoreImpact(roleId));
    }

    public async previewRoleAccess(roleIds: string[]) {
        const preview = await this.hrisApiRolesService.previewRoleAccess(roleIds);

        return Response.json(preview);
    }

    public async exportRoles(req: Request) {
        const backendResponse = await this.hrisApiRolesService.exportRoles(formatOf(req));
        return streamBinary(backendResponse);
    }

    public async exportRoleUsers(req: Request, roleId: string) {
        const backendResponse = await this.hrisApiRolesService.exportRoleUsers(roleId, formatOf(req));
        return streamBinary(backendResponse);
    }

    public async saveRolePermissions(req: Request, roleId: string) {
        const body = await RoleRoutes.fullReplace<UpdateRolePermissionsRequest>(req, "permissions", "role permissions");
        return RoleRoutes.withNewToken(await this.hrisApiRolesService.updateRolePermissions(roleId, body));
    }

    public async saveRoleFieldAccess(req: Request, roleId: string) {
        const body = await RoleRoutes.fullReplace<UpdateRoleFieldAccessRequest>(req, "fields", "role field access");
        return RoleRoutes.withNewToken(await this.hrisApiRolesService.updateRoleFieldAccess(roleId, body));
    }

    // A full replace: never fall back to an empty payload, that would wipe the whole role.
    private static async fullReplace<T>(req: Request, list: string, what: string): Promise<T> {
        let body: unknown;
        try {
            body = await req.json();
        } catch {
            throw new BadRequestError(`Invalid ${what} payload.`);
        }
        if (!body || !Array.isArray((body as Record<string, unknown>)[list])) {
            throw new BadRequestError(`Invalid ${what} payload.`);
        }
        return body as T;
    }

    // Saving changes the saver's access, so their token is reissued; the cookie is swapped so the
    // very next request is not refused.
    private static withNewToken({ accessToken }: { accessToken: string }) {
        const res = NextResponse.json({ ok: true }, { status: 200 });
        setSessionCookies(res, { accessToken });
        return res;
    }
}

export const roleRoutes = new RoleRoutes(hrisApiRolesService);
