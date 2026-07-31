import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from "@nestjs/common";

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const tenantIdFromHeader = request.headers["x-tenant-id"] as string | undefined;
    const tenantIdFromToken = request.user?.tenantId as string | undefined;

    if (!tenantIdFromHeader || !tenantIdFromToken) {
      throw new ForbiddenException("Tenant context is missing");
    }

    if (tenantIdFromHeader !== tenantIdFromToken) {
      throw new ForbiddenException("Tenant isolation violation");
    }

    request.tenantId = tenantIdFromToken;
    return true;
  }
}
