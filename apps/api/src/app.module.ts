import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { TerminusModule } from "@nestjs/terminus";
import { HealthModule } from "./modules/health/health.module";
import { CoreModule } from "./core/core.module";
import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { TenantsModule } from "./modules/tenants/tenants.module";
import { PeopleModule } from "./modules/people/people.module";
import { RelationshipsModule } from "./modules/relationships/relationships.module";
import { StoriesModule } from "./modules/stories/stories.module";
import { EventsModule } from "./modules/events/events.module";
import { MediaModule } from "./modules/media/media.module";
import { DocumentsModule } from "./modules/documents/documents.module";
import { TimelineModule } from "./modules/timeline/timeline.module";
import { SearchModule } from "./modules/search/search.module";
import { AiModule } from "./modules/ai/ai.module";
import { NotificationsModule } from "./modules/notifications/notifications.module";
import { AuditModule } from "./modules/audit/audit.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: [".env", "../../.env"] }),
    TerminusModule,
    CoreModule,
    HealthModule,
    AuthModule,
    UsersModule,
    TenantsModule,
    PeopleModule,
    RelationshipsModule,
    StoriesModule,
    EventsModule,
    MediaModule,
    DocumentsModule,
    TimelineModule,
    SearchModule,
    AiModule,
    NotificationsModule,
    AuditModule
  ]
})
export class AppModule {}