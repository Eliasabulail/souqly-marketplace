import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { APP_GUARD } from "@nestjs/core";
import { AccountModule } from "./account/account.module";
import { AuthGuard, AuthModule } from "./auth/auth.module";
import { CatalogModule } from "./catalog/catalog.module";
import { CartModule } from "./cart/cart.module";
import { ChatModule } from "./chat/chat.module";
import { DataModule } from "./data/data.module";
import { HealthModule } from "./health/health.module";
import { OrdersModule } from "./orders/orders.module";
import { PlatformModule } from "./platform/platform.module";
import { SellerModule } from "./seller/seller.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DataModule,
    AuthModule,
    HealthModule,
    CatalogModule,
    CartModule,
    ChatModule,
    OrdersModule,
    AccountModule,
    SellerModule,
    PlatformModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: AuthGuard }],
})
export class AppModule {}
