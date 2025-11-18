import { PixelConfiguration } from './pixel-models';
import { Inject, Injector, ModuleWithProviders, NgModule, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { PixelService } from './pixel-service';
import { AbpModule } from 'abp-ng2-module/dist/src/abp.module';
import { environment } from 'environments/environment';

@NgModule({
  imports: [],
})
export  class pixelModule {

  private static config: PixelConfiguration | null = null;

  constructor(
    private pixel: PixelService,
    @Inject(PLATFORM_ID) platformId: Object
  ) {

    if (!pixelModule.config) {
      return;
      //throw Error('ngx-pixel not configured correctly. Pass the `pixelId` property to the `forRoot()` function');
    }
    if (pixelModule.config.enabled && isPlatformBrowser(platformId)) {
      this.pixel.initialize();
    }
  }

  /**
   * Initiale the Facebook Pixel Module
   *
   * Add your Pixel ID as parameter
   */
  // static forRoot(config: PixelConfiguration): ModuleWithProviders<pixelModules> {
  //   this.config = config;
  //   const pixelId =config.pixelId;
  //   this.verifyPixelId(pixelId);

  //   return {
  //     ngModule: pixelModules,
  //     providers: [PixelService, { provide: 'config', useValue: config }]
  //   };
  // }

  static forRoot() : ModuleWithProviders {
    // this.config = config;
    // const pixelId =config.pixelId;
    // this.verifyPixelId(pixelId);
    return {
      ngModule: pixelModule,
      providers: [PixelService, { provide: 'config', useValue: {enabled:true,pixelId: environment.fbPixelId} }]
    };
  }


  /**
   * Verifies the Pixel ID that was passed into the configuration.
   * - Checks if Pixel was initialized
   * @param pixelId Pixel ID to verify
   */
  private static verifyPixelId(pixelId: string): void {
    // Have to verify first that all Pixel IDs follow the same 15 digit format
    if (pixelId === null || pixelId === undefined || pixelId.length === 0 ) {
      return ; //throw Error('Invalid Facebook Pixel ID. Did you pass the ID into the forRoot() function?');
    }
  }

}