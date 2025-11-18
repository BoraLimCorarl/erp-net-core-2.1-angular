import { Component, EventEmitter, Injector, Output, ViewChild, QueryList } from '@angular/core';
import { NgForm } from '@angular/forms';
import { AppComponentBase } from '@shared/common/app-component-base';
import {
    CommonLookupServiceProxy, CreateTenantInput,
    PasswordComplexitySetting, ProfileServiceProxy,
    TenantServiceProxy, SubscribableEditionComboboxItemDto, GetSubscriptionInput, SignUpServiceProxy,
    FindEditionInput,
    SubscriptionPromotionInput,
    PromotionServiceProxy,
    PromotionCampaignServiceProxy,
    GetPackagePromotionListDto,    GetPromotionOutput,
    PromotionSummaryDto,
    SubscriptionCampaignPromotionInput
} from '@shared/service-proxies/service-proxies';
import * as _ from 'lodash';
import * as moment from 'moment';
import { ModalDirective } from 'ngx-bootstrap';
import { from } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { PromotionCampaignComboComponent } from '../shared/promotion-campaign-combo.component';

@Component({
    selector: 'createTenantModal',
    templateUrl: './create-tenant-modal.component.html'
})
export class CreateTenantModalComponent extends AppComponentBase {

    @ViewChild('createModal') modal: ModalDirective;
    //@ViewChildren('campaignCombo') campaigns: QueryList<PromotionCampaignComboComponent>;

    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active = false;
    submited: boolean;
    saving = false;
    isLoading = false;
    setRandomPassword = true;
    useHostDb = true;
    editions: SubscribableEditionComboboxItemDto[] = [];
    tenant: CreateTenantInput;
    passwordComplexitySetting: PasswordComplexitySetting = new PasswordComplexitySetting();
    startDate: Date = new Date();
    endDate = new Date();
    invoiceDate = new Date();
    subscriptionUtcDate: Date;
    _subscriptionDate: Date = new Date();
    get subscriptionDate(): Date {
        return this._subscriptionDate;
    }
    set subscriptionDate(value: Date) {
        this._subscriptionDate = value;
        this.subscriptionUtcDate = this.toUTCDate(value);
    }
    oldSubscriptionDate: Date;
    activeTap = 1;
    isPaid: boolean = false;
    GetPromotionInput: any;
    defaultPromotion: GetPromotionOutput;

    constructor(
        injector: Injector,
        private _tenantService: TenantServiceProxy,
        private _commonLookupService: CommonLookupServiceProxy,
        private _profileService: ProfileServiceProxy,
        private _signUpService: SignUpServiceProxy,
        private _promotionService : PromotionServiceProxy,
        private _promotionCampaignService: PromotionCampaignServiceProxy,
    ) {
        super(injector);
    }

    show(signId?: string) {
        this.active = true;
        this.submited = false;
        this.init();
        if (signId != null && signId != undefined) {
            this.tenant.signUpId = signId;
            this.getDetailSignUp(signId);
        }
        this._profileService.getPasswordComplexitySetting().subscribe(result => {
            this.passwordComplexitySetting = result.setting;
            this.modal.show();
        });
    }

    onShown(): void {
        document.getElementById('TenancyName').focus();
    }

    setRandomChange(bool: boolean) {
        if (bool == false) {
            this.tenant.shouldChangePasswordOnNextLogin = false;

        }
    }
  
    onSubscriptionDateChange(event?) {
       
        if (!this.oldSubscriptionDate || this.oldSubscriptionDate.toLocaleDateString() == this.startDate.toLocaleDateString()) {
                this.startDate = this.subscriptionDate;
        }

        if (this.tenant.subscription.packageId) {
            this.getDefaultPromotion();
        }

        this.oldSubscriptionDate = this.subscriptionDate;
    }

    onStartDateChange(event?) {
        this.setDate();
    }

    getDefaultPromotion() {

        if (!this.tenant.subscription.packageId) return;     

        this.isLoading = true;
        let date = this.subscriptionDate ? this.subscriptionDate : this.startDate;
            
        this._promotionService.getDefaultPromotion(undefined, moment(this.toUTCDate(date)), this.tenant.subscription.packageId)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe(x => {

                this.defaultPromotion = x;
                this.mapPromotion();
        });
    };

    mapPromotion() {

        if (!this.defaultPromotion) return;

        this.tenant.subscription.subscriptionPromotions = [];

        if (this.defaultPromotion.specificPackagePromotions && this.defaultPromotion.specificPackagePromotions.length) {
            let promotion: SubscriptionPromotionInput;

            if (this.tenant.editionId) {
                let promotions = this.defaultPromotion.specificPackagePromotions.reduce((r, p) => r.concat(p.campaignEditionPromotions.filter(f => f.editionId == this.tenant.editionId)), []);
                let maxValue = promotions.sort((a, b) => b.value - a.value)[0];
                let find = this.defaultPromotion.specificPackagePromotions.find(f => f.campaignId == maxValue.campaignId);
                promotion = this.mapPromotionInput(find);

                if (find) {
                    promotion.promotionType = +maxValue.promotionType;
                    promotion.promotionId = maxValue.promotionId;
                    promotion.promotionName = maxValue.promotionName;
                    promotion.value = maxValue.value;
                    promotion.isTrial = maxValue.isTrial;
                }
            }
            else {
                promotion = this.mapPromotionInput(this.defaultPromotion.specificPackagePromotions[0]);                
            }
            this.tenant.subscription.subscriptionPromotions.push(promotion);
        }
        else if (this.defaultPromotion.promotions && this.defaultPromotion.promotions.length) {
            this.defaultPromotion.promotions.map(p => this.tenant.subscription.subscriptionPromotions.push(this.mapPromotionInput(p)));
        }

        let freeTrial = this.tenant.subscription.subscriptionPromotions.find(t => t.promotionType == 2 && t.isTrial);
        if (freeTrial) this.tenant.subscription.isTrail = true;

        this.setDate();
    }

    mapPromotionInput(p: PromotionSummaryDto) {
        let promotion = new SubscriptionPromotionInput();
        promotion.promotionType = +p.promotionType;
        promotion.promotionId = p.id;
        promotion.value = p.value;
        promotion.isTrial = p.isTrial;
        promotion.campaignId = p.campaignId;
        promotion.isRenewable = p.isRenewable;
        promotion.isEligibleWithOther = p.isEligibleWithOther;
        promotion.isSpecificPackage = p.isSpecificPackage;
        promotion.campaignEditionPromotions = p.campaignEditionPromotions;
        return promotion;
    }
    
    setDate() {

        let addFreeMonth = 0;
        let freeMonthPromotions = this.tenant.subscription.subscriptionPromotions ? this.tenant.subscription.subscriptionPromotions.filter(f => f.promotionType == 2) : undefined;

        if (freeMonthPromotions) addFreeMonth = freeMonthPromotions.reduce((total, p) => { return total + p.value }, 0);

        this.invoiceDate = new Date(this.startDate.getFullYear(), this.startDate.getMonth() + addFreeMonth, this.startDate.getDate(), this.startDate.getHours(), this.startDate.getMinutes(), this.startDate.getMilliseconds());

        let addYear = this.tenant.subscription.durationType == 1 ? this.tenant.subscription.duration : 0;
        let addMonth = this.tenant.subscription.durationType == 2 ? this.tenant.subscription.duration : 0;
        let addDay = this.tenant.subscription.durationType == 3 ? this.tenant.subscription.duration : 0;

        this.endDate = new Date(this.invoiceDate.getFullYear() + addYear, this.invoiceDate.getMonth() + addMonth, this.invoiceDate.getDate() + addDay - 1, this.invoiceDate.getHours(), this.invoiceDate.getMinutes(), this.invoiceDate.getMilliseconds());
    }


    getDetailSignUp(id: string) {
        this.isLoading = true;
        this._signUpService.getDetail(id).pipe(finalize(() => this.isLoading = false)).subscribe(x => {
            this.tenant.adminEmailAddress = x.email,
            this.tenant.name = x.companyOrStoreName,
            this.tenant.userName = x.email.substring(0, x.email.indexOf("@"));
            this.tenant.useDefaultAccount = true;
            this.tenant.defaultInventoryReportTemplate = true;
            this.startDate = this.toLocalDate(x.creationTime);
            this.invoiceDate = this.toLocalDate(x.creationTime);
            this.endDate = new Date(this.startDate.getFullYear(), this.startDate.getMonth() + this.tenant.subscription.duration, this.startDate.getDate() - 1, this.startDate.getHours(), this.startDate.getMinutes(), this.startDate.getMilliseconds());

        });
    }

    init(): void {
        this.activeTap = 1;
        this.tenant = new CreateTenantInput();
        this.tenant.subscription = new GetSubscriptionInput();
        this.tenant.subscription.subscriptionPromotions = [];
        this.tenant.prifix = "ITM";
        this.tenant.itemCode = "0001";
        this.tenant.autoItemCode = false;
        this.tenant.isActive = true;
        this.tenant.shouldChangePasswordOnNextLogin = true;
        this.tenant.sendActivationEmail = true;
        this.tenant.editionId = 0;
        this.tenant.isInTrialPeriod = false;
        this.tenant.subscription.durationType = 1;
        this.tenant.subscription.duration = 1;
        this.tenant.subscription.endDate = moment().startOf('days');
        this.tenant.subscription.startDate = moment().startOf('days');
        this.subscriptionDate = new Date();
        this.oldSubscriptionDate = this.subscriptionDate;
        this.startDate = this.subscriptionDate;
        this.setDate();

        this.getEdition(undefined);       

    }

    getEdition(packageId?: string) {
        this.editions = [];
        var input = FindEditionInput.fromJS({
            packageId: packageId,
        });
        this._commonLookupService.findEditions(input)
            .subscribe((result) => {
                this.editions = result.items.map(t => { t['id'] = + t.value; return t; });
                //let notAssignedItem = new SubscribableEditionComboboxItemDto();
                //notAssignedItem['id'] = 0;
                //notAssignedItem.displayText = this.l('NotAssigned');
                //this.editions.unshift(notAssignedItem);                       
            });
    }
     
    onPromotionChange(selected: SubscriptionPromotionInput, event?: GetPackagePromotionListDto, ) {

        if (event) {
            selected.promotionType = +event.promotionType;
            selected.promotionName = event.promotionName;
            selected.value = event.promotionType == 1 ? event.discountRate : event.extraMonth;
            selected.isTrial = event.isTrial;

            if (event.isTrial) this.tenant.subscription.isTrail = true;
        }
        else {
            selected.promotionType = undefined;
            selected.value = 0;
            selected.promotionName = "";
            selected.isTrial = false;
        }

        this.setDate();
    }
   

    save(form: NgForm): void {

        this.submited = true;
        this.saving = true;
        if (form.invalid || !this.tenant.editionId || !this.tenant.adminEmailAddress) {
            this.saving = false;
            return;
        }
        if (this.tenant.subscription.duration == 0 && !this.tenant.subscription.unlimited && !this.tenant.subscription.isTrail) {
            this.saving = false;
            return;
        }

        if (this.invalidPromotion) {
            this.saving = false;
            return;
        }

        if (this.tenant.subscription.unlimited) {

            this.tenant.subscription.unlimited = true;
            this.tenant.subscription.editionId = this.tenant.editionId;
            this.tenant.subscription.subscriptionDate = moment(this.toUTCDate(this.subscriptionDate));
            this.tenant.subscription.startDate = moment(this.toUTCDate(this.subscriptionDate));
            this.tenant.subscription.endDate = null;
            this.tenant.subscription.durationType = null;
            this.tenant.subscription.duration = null;
            this.tenant.subscription.invoiceDate = null;
            this.tenant.subscription.subscriptionDate = null;
            this.tenant.subscription.subscriptionPromotions = [];
            this.tenant.subscriptionEndDateUtc = null;
            this.tenant.subscription.showWarning = false;
            this.tenant.subscription.isTrail = false;
        }
        else {
            this.tenant.subscription.startDate = moment(this.toUTCDate(this.startDate));
            this.tenant.subscription.endDate = moment(this.toUTCDate(this.endDate));
            this.tenant.subscription.invoiceDate = moment(this.toUTCDate(this.invoiceDate));
            this.tenant.subscription.subscriptionDate = moment(this.toUTCDate(this.subscriptionDate));
        }

        if (this.setRandomPassword) {
            this.tenant.adminPassword = null;
        }

        if (this.tenant.editionId === 0) {
            this.tenant.editionId = null;
        }

        if (this.isPaid) {
            this.tenant.subscription.showWarning = false;
        }
        else if (!this.isPaid) {
            this.tenant.subscription.isTrail = false;
        }

        this._tenantService.createTenant(this.tenant)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
                this.modalSave.emit(null);

            });
    }

    close(): void {
        this.active = false;
        this.isLoading = false;
        this.saving = false;

        this.tenant.subscription.subscriptionPromotions = [];
        this.modal.hide();

    }

    onPackageChange(param?: any) {
        this.getEdition(param);
        this.getDefaultPromotion();
    }

    selectEitionChange(edition?: SubscribableEditionComboboxItemDto): void {

        if (!edition) return;

        this.isPaid = edition.isPaid;

        if (this.tenant.subscription.subscriptionPromotions && this.tenant.subscription.subscriptionPromotions.length) {
            let specificPromotions = this.tenant.subscription.subscriptionPromotions.filter(f => f.isSpecificPackage);
            if (specificPromotions && specificPromotions.length) {
                specificPromotions.map(m => {
                    let find = m.campaignEditionPromotions.find(f => f.editionId == this.tenant.editionId);
                    if (find) {
                        m.promotionType = +find.promotionType;
                        m.promotionId = find.promotionId;
                        m.promotionName = find.promotionName;
                        m.value = find.value;
                        m.isTrial = find.isTrial;
                    }
                });
            }

            this.setDate();
        }
       
    }
    
    onCampaingPromotionChange(promotion: SubscriptionPromotionInput, selected: SubscriptionCampaignPromotionInput, event?) {

        if (event) {
            selected.promotionType = +event.promotionType;
            selected.promotionName = event.promotionName;
            selected.value = event.promotionType == 1 ? event.discountRate : event.extraMonth;
            selected.isTrial = event.isTrial;

            if (event.isTrial) this.tenant.subscription.isTrail = true;
        }
        else {
            selected.promotionType = undefined;
            selected.value = 0;
            selected.promotionName = "";
            selected.isTrial = false;
        }

        if (this.tenant.editionId && selected.editionId == this.tenant.editionId) {
            promotion.promotionId = selected.promotionId;
            promotion.value = selected.value;
            promotion.isTrial = selected.isTrial;
            promotion.promotionType = +selected.promotionType;
            promotion.promotionName = selected.promotionName;

            this.setDate();
        }
    }

    addPromotion() {
        if (!this.tenant.subscription.subscriptionPromotions) this.tenant.subscription.subscriptionPromotions = [];

        let promotion = new SubscriptionPromotionInput();
        this.tenant.subscription.subscriptionPromotions.push(promotion);
    }

    removePromotion(index) {

        let p = this.tenant.subscription.subscriptionPromotions[index];

        if (this.tenant.subscription.subscriptionPromotions) this.tenant.subscription.subscriptionPromotions.splice(index, 1);

        if(p.promotionType == 2) this.setDate();
    }

    onCampaignChange(promotion: SubscriptionPromotionInput) {

        if (!this.tenant.editionId) return;

        if (promotion.campaignId) {
            this.isLoading = true;
            this._promotionCampaignService.getPromotion(promotion.campaignId, this.tenant.editionId)
                .pipe(finalize(() => this.isLoading = false))
                .subscribe((p) => {
                    if (p) {
                        promotion.promotionId = p.id;
                        promotion.promotionName = p.promotionName;
                        promotion.isRenewable = p.isRenewable;
                        promotion.isEligibleWithOther = p.isEligibleWithOther;
                        promotion.promotionType = +p.promotionType;
                        promotion.value = p.value;
                        promotion.isSpecificPackage = p.isSpecificPackage;
                        promotion.campaignEditionPromotions = p.campaignEditionPromotions;

                        if (p.isTrial) this.tenant.subscription.isTrail = true;
                    }

                    this.setDate();
                });
        }
        else {
            promotion.promotionId = undefined;
            promotion.promotionName = undefined;
            promotion.isRenewable = undefined;
            promotion.isEligibleWithOther = undefined;
            promotion.promotionType = undefined;
            promotion.value = 0;
            promotion.isSpecificPackage = undefined;
            promotion.campaignEditionPromotions = undefined;
        }
       
    }

    onDurationTypeChange(e?) {
        this.setDate();
    }

    onDurationChange(e?) {
        this.setDate();
    }

    get invalidPromotion() : boolean {
        return this.tenant.subscription.subscriptionPromotions && this.tenant.subscription.subscriptionPromotions.length && this.tenant.subscription.subscriptionPromotions.find(f => !f.promotionId) != undefined;
    }

}
