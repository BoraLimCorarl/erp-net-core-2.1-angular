import { Component, ElementRef, EventEmitter, Injector, Output, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { AppComponentBase } from '@shared/common/app-component-base';
import { GetPackagePromotionListDto, CommonLookupServiceProxy, FindEditionInput, PromotionServiceProxy, SubscribableEditionComboboxItemDto, SubscriptionPromotionInput, TenantEditDto, TenantServiceProxy, PromotionCampaignServiceProxy, SubscriptionCampaignPromotionInput, GetPromotionOutput, PromotionSummaryDto  } from '@shared/service-proxies/service-proxies';
import * as _ from 'lodash';
import * as moment from 'moment';
import { ModalDirective } from 'ngx-bootstrap';
import { from } from 'rxjs';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'editTenantModal',
    templateUrl: './edit-tenant-modal.component.html'
})
export class EditTenantModalComponent extends AppComponentBase {

    @ViewChild('editModal') modal: ModalDirective;

    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    active = false;
    saving = false;
    submited = false;

    tenant = new TenantEditDto();
    currentConnectionString: string;
    editions: SubscribableEditionComboboxItemDto[] = [];
    isLoading = false;
    startDate: Date = new Date();
    endDate = new Date();
    activeTap = 1;
    isPaid: boolean = false;    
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

    defaultPromotion: GetPromotionOutput;
    freeRemainingDays: number = 0;
    remainingDays: number = 0;
    upgradeFromFreeMonths: number = 0;

    constructor(
        injector: Injector,
        private _tenantService: TenantServiceProxy,
        private _commonLookupService: CommonLookupServiceProxy,
        private _promotionService: PromotionServiceProxy,
        private _promotionCampaignService: PromotionCampaignServiceProxy,
    ) {
        super(injector);
    }

    show(tenantId: number): void {
        this.active = true;
        this.activeTap = 1;
        this.isLoading = false;
        this.submited = false;
        this.getDetail(tenantId);
    }

    getDetail(tenantId: any) {
        this._tenantService.getTenantForEdit(tenantId).subscribe((tenantResult) => {
            this.tenant = tenantResult;
            this.currentConnectionString = tenantResult.connectionString;                  
            if (!this.tenant.subscription.unlimited) {
                this.startDate = this.toLocalDate(this.tenant.subscription.startDate);
                this.endDate = this.toLocalDate(this.tenant.subscription.endDate);
                this.invoiceDate = this.toLocalDate(this.tenant.subscription.invoiceDate);
                this.subscriptionDate = this.toLocalDate(this.tenant.subscription.subscriptionDate);
                if (this.tenant.upgradeFromSubscription) this.calculateRemainingDays();
            }
            else {
                this.subscriptionDate = this.toLocalDate(this.tenant.subscription.subscriptionDate);
                this.startDate = this.toLocalDate(this.tenant.subscription.startDate);
                this.endDate = new Date(this.startDate.getFullYear(), this.startDate.getMonth() + this.tenant.subscription.duration, this.startDate.getDate(), this.startDate.getHours(), this.startDate.getMinutes(), this.startDate.getMilliseconds());
            }
            this.getEdition(this.tenant.subscription.packageId);
            this.modal.show();
           
        });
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
                //notAssignedItem.value = '0';
                //notAssignedItem.displayText = this.l('NotAssigned');
                //this.editions.unshift(notAssignedItem);

                let selectedEdition = result.items.find(f => +f.value == this.tenant.editionId);
                if (selectedEdition) this.isPaid = selectedEdition.isPaid;
            });
    }


    getDefaultPromotion(callBack?: () => void) {

        if (!this.tenant.subscription.packageId) return;

        this.isLoading = true;
        let date = this.subscriptionDate ? this.subscriptionDate : this.startDate;

        let upgradeFromSubscriptionId = this.tenant.subscription.upgradeFromSubscriptionId ? this.tenant.subscription.upgradeFromSubscriptionId : undefined;

        this._promotionService.getDefaultPromotion(upgradeFromSubscriptionId, moment(this.toUTCDate(date)), this.tenant.subscription.packageId)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe(x => {
                this.defaultPromotion = x;
                this.mapPromotion();
              
                if (callBack) callBack();
            });
    };

    mapPromotion() {

        if (!this.defaultPromotion) return;

        this.tenant.subscription.subscriptionPromotions = [];
        let subscriptionPromotions: SubscriptionPromotionInput[] = []; 

        let isEligibleWithOther = false;
        if (this.defaultPromotion.renewablePromotions && this.defaultPromotion.renewablePromotions.length) {
            this.defaultPromotion.renewablePromotions.map(p => {
                let promotion = this.mapPromotionInput(p);

                if (p.isSpecificPackage && p.campaignEditionPromotions && this.tenant.editionId) {
                    let find = p.campaignEditionPromotions.find(f => f.editionId == this.tenant.editionId);
                    if (find) {
                        promotion.promotionType = +find.promotionType;
                        promotion.promotionId = find.promotionId;
                        promotion.promotionName = find.promotionName;
                        promotion.value = find.value;
                        promotion.isTrial = find.isTrial;
                    }
                }

                if (p.isEligibleWithOther) isEligibleWithOther = true;
                subscriptionPromotions.push(promotion);               
            });
        }

        var extraPromotions = this.getExtraPromotionHeper();        

        if (extraPromotions.length) {
            if (isEligibleWithOther) {
                this.tenant.subscription.subscriptionPromotions = subscriptionPromotions.concat(extraPromotions);
            }
            else {
                let allPromotions = subscriptionPromotions.concat(extraPromotions);

                let maxValue = allPromotions.sort((a, b) => b.value - a.value)[0];
                this.tenant.subscription.subscriptionPromotions.push(maxValue);
            }
        }
        else {
            this.tenant.subscription.subscriptionPromotions = subscriptionPromotions;
        }


        if (!this.tenant.subscription.upgradeFromSubscriptionId) {
            let freeTrial = this.tenant.subscription.subscriptionPromotions.find(t => t.promotionType == 2 && t.isTrial);
            if (freeTrial) this.tenant.subscription.isTrail = true;
        }

        this.setDate();
    }

    getExtraPromotionHeper() {

        if (!this.defaultPromotion) return [];

        let result: SubscriptionPromotionInput[] = [];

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
            result.push(promotion);
        }
        else if (this.defaultPromotion.promotions && this.defaultPromotion.promotions.length) {
            this.defaultPromotion.promotions.map(p => result.push(this.mapPromotionInput(p)));
        }

        return result;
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


    onSubscriptionDateChange(event?) {
        
        if (this.tenant.upgradeFromSubscription) {
            this.calculateRemainingDays();
        }
        else if (!this.oldSubscriptionDate || this.oldSubscriptionDate.toLocaleDateString() == this.startDate.toLocaleDateString()) {
            this.startDate = this.subscriptionDate;
        }

        if (this.tenant.subscription.packageId) {
            this.getDefaultPromotion(() => this.setRenewUpgradeInfo());
        }
        else
        {
            this.setRenewUpgradeInfo();
        }

        this.oldSubscriptionDate = this.subscriptionDate;
    }
    
    calculateRemainingDays() {
        if (this.tenant.subscription.unlimited || !this.tenant.upgradeFromSubscription || this.tenant.upgradeFromSubscription.unlimited) return;

        let subscriptionDate = new Date(this.subscriptionDate.toDateString());

        let invoiceDate = this.toLocalDate(this.tenant.upgradeFromSubscription.invoiceDate ? this.tenant.upgradeFromSubscription.invoiceDate.startOf('day') : this.tenant.upgradeFromSubscription.startDate.startOf('day'));
        let startDate = invoiceDate > subscriptionDate ? invoiceDate : subscriptionDate;
        let endDate = this.toLocalDate(this.tenant.upgradeFromSubscription.endDate.endOf('day'));

        this.remainingDays = this.getTotalDays(startDate, endDate);

        this.freeRemainingDays = 0;
        if (this.tenant.upgradeFromSubscription.subscriptionPromotions && this.tenant.upgradeFromSubscription.subscriptionPromotions.length) {

            let subscriptionFreeExtraMonths = this.tenant.upgradeFromSubscription.subscriptionPromotions.filter(s => s.promotionType == 2);

            if (subscriptionFreeExtraMonths) {
                this.upgradeFromFreeMonths = subscriptionFreeExtraMonths.reduce((total, p) => { return total + p.value }, 0);
                var freeEndDate = this.toLocalDate(this.tenant.upgradeFromSubscription.startDate.add(this.upgradeFromFreeMonths, 'M').add(-1,'d').endOf('day'));
                this.freeRemainingDays = this.getTotalDays(subscriptionDate, freeEndDate);
            }
        }

    }

    setRenewUpgradeInfo() {
        if (this.tenant.subscription.unlimited || !this.tenant.upgradeFromSubscription || this.tenant.upgradeFromSubscription.unlimited || !this.tenant.editionId) return;

        //expired
        if (this.remainingDays <= 0) {
            this.startDate = this.subscriptionDate;
        }
        else if (this.tenant.upgradeFromSubscription.isTrail) {
            this.startDate = this.toLocalDate(this.tenant.upgradeFromSubscription.endDate);
        }
        else {
            let renew = this.tenant.upgradeFromSubscription.editionId == this.tenant.editionId;

            if (renew) {
                this.startDate = this.toLocalDate(this.tenant.upgradeFromSubscription.endDate.add(1, 'd'));
                this.tenant.subscription.duration = 1;
                this.tenant.subscription.durationType = 1;
            }
            else if (this.freeRemainingDays > 0) {
                this.startDate = this.toLocalDate(this.tenant.upgradeFromSubscription.startDate);
                this.tenant.subscription.duration = 1;
                this.tenant.subscription.durationType = 1;
            }
            else if (this.remainingDays >= 365) {
                this.startDate = this.toLocalDate(this.tenant.upgradeFromSubscription.startDate);
                this.tenant.subscription.duration = 1;
                this.tenant.subscription.durationType = 1;
            }
            else {

                let addFreeMonth = 0;
                let freeMonthPromotions = this.tenant.subscription.subscriptionPromotions ? this.tenant.subscription.subscriptionPromotions.filter(f => f.promotionType == 2) : undefined;
                if (freeMonthPromotions) addFreeMonth = freeMonthPromotions.reduce((total, p) => { return total + p.value }, 0);

                if (addFreeMonth > 0 && this.upgradeFromFreeMonths > 0 && addFreeMonth > this.upgradeFromFreeMonths) {
                    this.startDate = new Date(this.subscriptionDate.getFullYear(), this.subscriptionDate.getMonth() - this.upgradeFromFreeMonths, this.subscriptionDate.getDate(), this.subscriptionDate.getHours(), this.subscriptionDate.getMinutes(), this.subscriptionDate.getSeconds(), this.subscriptionDate.getMilliseconds());
                }
                else {
                    this.startDate = this.subscriptionDate;
                }
                
                this.tenant.subscription.duration = this.remainingDays;
                this.tenant.subscription.durationType = 3;
            }
        }
    }


    onStartDateChange(event?) {
        this.setDate();
    }

    onPackageChange(param?: any) {
        this.getEdition(param);
        this.getDefaultPromotion();
    }

    onShown(): void {
        document.getElementById('name').focus();
    }

    save(form: NgForm): void {

        this.submited = true;
        this.saving = true;

        if (form.invalid || !this.tenant.editionId) {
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
            this.tenant.subscription.subscriptionPromotions = [];
            this.tenant.subscription.showWarning = false;
            this.tenant.subscription.isTrail = false;
        }
        else {
            this.tenant.subscription.startDate = moment(this.toUTCDate(this.startDate));
            this.tenant.subscription.endDate = moment(this.toUTCDate(this.endDate));
            this.tenant.subscription.invoiceDate = moment(this.toUTCDate(this.invoiceDate));
            this.tenant.subscription.subscriptionDate = moment(this.toUTCDate(this.subscriptionDate));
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

        this._tenantService.updateTenant(this.tenant)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close(form);
                this.modalSave.emit(null);
            });
    }

    close(form: NgForm): void {
        this.active = false;
        this.saving = false;
        this.modal.hide();
        form.reset();
    }

    onPromotionChange(selected: SubscriptionPromotionInput, event?: GetPackagePromotionListDto,) {

        if (event) {
            selected.promotionType = +event.promotionType;
            selected.value = event.promotionType == 1 ? event.discountRate : event.extraMonth;
            selected.promotionName = event.promotionName;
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

        if (this.tenant.upgradeFromSubscription) {
            this.setRenewUpgradeInfo();
        }
       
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

    addPromotion() {
        if (!this.tenant.subscription.subscriptionPromotions) this.tenant.subscription.subscriptionPromotions = [];

        let promotion = new SubscriptionPromotionInput();
        this.tenant.subscription.subscriptionPromotions.push(promotion);
    }

    removePromotion(index) {

        let p = this.tenant.subscription.subscriptionPromotions[index];

        if (this.tenant.subscription.subscriptionPromotions) this.tenant.subscription.subscriptionPromotions.splice(index, 1);

        if (p.promotionType == 2) this.setDate();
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

                        if (p.isTrial && !this.tenant.upgradeFromSubscription) this.tenant.subscription.isTrail = true;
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


    onDurationTypeChange(e?) {
        this.setDate();
    }

    onDurationChange(e?) {
        this.setDate();
    }

    get invalidPromotion(): boolean {
        return this.tenant.subscription.subscriptionPromotions && this.tenant.subscription.subscriptionPromotions.length && this.tenant.subscription.subscriptionPromotions.find(f => !f.promotionId) != undefined;
    }
}
