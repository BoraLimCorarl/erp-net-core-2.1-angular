import { Component, OnInit, Injector, AfterViewInit } from '@angular/core';
import { AppComponentBase, GalleryComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { PermissionName } from '@app/shared/common/auth/permission-name.component';
import { Title } from '@angular/platform-browser';
import { CompanyProfileServiceProxy, TenantDetailOutput, CAddress as Address, AccountCycle, MultiCurrencyOutput } from '@shared/service-proxies/service-proxies';
import { AppConsts } from '@shared/AppConsts';
@Component({
  selector: 'app-company-profile',
  templateUrl: './company-profile.component.html',
  styleUrls: ['./company-profile.component.css'],
  animations: [appModuleAnimation()]
})
export class CompanyProfileComponent extends GalleryComponentBase implements OnInit, AfterViewInit {
    activeTap: string = 'companyProfile';
    canEdit: boolean = this.permission.isGranted(PermissionName.tenant.setup.companyProfile.update);
    loading: boolean = false;
    remoteServiceBaseUrl: string = AppConsts.remoteServiceBaseUrl;

    canViewPOS = this.isGranted(PermissionName.tenant.pos.pos);
    canViewProduction = this.isGranted(PermissionName.tenant.Productions.main);
    hasPosFeature = this.feature.isEnabled("App.CustomersFeaturePOS");
    hasProductionFeature = this.feature.isEnabled("App.ProductionFeature");
    hasCustomerInvoiceFeature = this.feature.isEnabled("App.CustomersFeatureInvoices");
    hasCustomerReceivePaymentFeature = this.feature.isEnabled("App.CustomersFeatureReceivePayments"); 
    hasBankFeature = this.feature.isEnabled("App.BankFeature");
    hasVendorsFeaturePayBills  = this.feature.isEnabled("App.VendorsFeaturePayBills");;
    hasVendorsFeatureBills = this.feature.isEnabled("App.VendorsFeatureBills");
    hasBankBankTransactions = this.feature.isEnabled("App.BankFeatureBankTransactions");
    hasProductionFeatureProductionPlan = this.feature.isEnabled("App.ProductionFeatureProductionPlan");
    hasCustomersPhysicalCountFeature = this.feature.isEnabled("App.CustomersFeaturePhysicalCounts");

    hasVendorsPurchaseOrderFeature = this.feature.isEnabled("App.VendorsFeaturePurchaseOrders");
    hasSaleOrderFeature = this.feature.isEnabled("App.CustomersFeatureSaleOrders");
    hasExchangeRateFeature = this.feature.isEnabled("App.SetupFeatureExchangeRate");
    tenancyName : string;
    constructor(injector: Injector, private _companyService: CompanyProfileServiceProxy, private titleService: Title) {
        super(injector);
        this.titleService.setTitle(this.l("CompanyProfile") + this.corarlApp);
    }

    model: TenantDetailOutput;
    itemList: MultiCurrencyOutput[] = [];
    ngOnInit() {
        this.loading = true;
        this.tenancyName = this.appSession.tenancyName;
        this.model = new TenantDetailOutput();
        this.model.companyAddress = new Address();
        this.model.legalAddress = new Address();
        this.model.accountCycle = new AccountCycle();      
        this._companyService.getDetail(
            this.appSession.tenantId
        ).subscribe((result) => {
            this.loading = false;
            this.model = result;       
            this.itemList = result.multiCurreceis.map(i => {
                let obj = MultiCurrencyOutput.fromJS({
                    id: i.id,
                    name: i.name,
                    code: i.code,
                    symbol: i.symbol,
                    currencyId: i.id
                });
                return obj;
            });

        });
    }

    ngAfterViewInit() {
        var imageId = this.appSession.tenant != null &&  this.appSession.tenant.logoId != null  ? this.appSession.tenant.logoId : null;
        this.loadImage(imageId);
    }
    loadImage(imageId: string) {
        let image = document.getElementById('image') as HTMLImageElement;
        if (!image) return;

        if (imageId) {
            this.download(imageId, "blob", result => {
                image.src = URL.createObjectURL(result);
            });
        }
        else {
            image.src = this.blankItemImageUrl;
        }
    }

    downloadDebugFile() {
        this._companyService.downloadDebugFile()
            .subscribe(t => {
                // download file from server
                window.location.href = AppConsts.remoteServiceBaseUrl + t.fileUrl;
            });
    }
}
