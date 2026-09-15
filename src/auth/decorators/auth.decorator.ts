import { applyDecorators, SetMetadata, UseGuards } from "@nestjs/common";
import { UserRoleGuard } from "../guards/user-role-guard/user-role.guard";
import { AuthGuard } from "@nestjs/passport";
import { ValidRoles } from "../interfaces/valid-roels";
import { RoleProtected } from "./role-protected.decorator";

export function Auth(...roles: ValidRoles[]){
    return applyDecorators(
        RoleProtected(...roles),
        UseGuards(AuthGuard(), UserRoleGuard),

    )
}