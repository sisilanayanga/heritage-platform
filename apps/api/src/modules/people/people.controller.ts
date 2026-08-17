import {
  Controller,
  Get,
  Post,
  Patch,
  UseGuards,
  Req,
  Param,
  Body,
} from "@nestjs/common";
import { PeopleService } from "./people.service";
import { JwtAuthGuard } from "../../core/auth/jwt-auth.guard";
import { TenantGuard } from "../../core/tenancy/tenant.guard";
import { RelationshipsService } from "../relationships/relationships.service";
import { CreateRelationshipsDto } from "../relationships/dto/create-relationships.dto";
import { CreatePeopleDto } from "./dto/create-people.dto";

@Controller("people")
@UseGuards(JwtAuthGuard, TenantGuard)
export class PeopleController {
  constructor(
    private readonly service: PeopleService,
    private readonly relationshipsService: RelationshipsService,
  ) {}

  @Get()
  list(@Req() request: { tenantId: string }) {
    return this.service.list(request.tenantId);
  }

  @Post()
  create(@Body() dto: CreatePeopleDto, @Req() request: { tenantId: string }) {
    return this.service.create(request.tenantId, dto);
  }

  @Get("family-trees/roots")
  getRootPersons(@Req() request: { tenantId: string }) {
    return this.service.getRootPersons(request.tenantId);
  }

  @Get(":personId")
  getById(@Param("personId") personId: string, @Req() request: { tenantId: string }) {
    return this.service.getById(request.tenantId, personId);
  }

  @Patch(":personId")
  update(
    @Param("personId") personId: string,
    @Body() dto: Partial<CreatePeopleDto>,
    @Req() request: { tenantId: string },
  ) {
    return this.service.update(request.tenantId, personId, dto);
  }

  @Get(":personId/family-tree")
  getFamilyTree(
    @Param("personId") personId: string,
    @Req() request: { tenantId: string },
  ) {
    return this.service.getFamilyTree(request.tenantId, personId);
  }

  @Get(":personId/descendants")
  getDescendants(
    @Param("personId") personId: string,
    @Req() request: { tenantId: string },
  ) {
    return this.service.getDescendants(request.tenantId, personId);
  }

  @Get(":personId/ancestors")
  getAncestors(
    @Param("personId") personId: string,
    @Req() request: { tenantId: string },
  ) {
    return this.service.getAncestors(request.tenantId, personId);
  }

  @Post(":personId/relationships")
  createRelationship(
    @Param("personId") personId: string,
    @Body() dto: CreateRelationshipsDto,
    @Req() request: { tenantId: string },
  ) {
    return this.relationshipsService.create(request.tenantId, dto);
  }
}
