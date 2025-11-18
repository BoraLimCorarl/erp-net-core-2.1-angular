

import { BsModalRef } from 'ngx-bootstrap';
import { NgForm } from '@angular/forms';
import { Component, OnInit, Output, EventEmitter, Injector, ViewChild, HostListener, ChangeDetectorRef, Input } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { GetPackagePromotionListDto, TenantServiceProxy, GetSubscriptionInput, SubscribableEditionComboboxItemDto, CommonLookupServiceProxy, PromotionCampaignServiceProxy, SubscriptionPromotionInput, FindEditionInput, PromotionServiceProxy, SubscriptionCampaignPromotionInput, GetPromotionOutput, PromotionSummaryDto } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import * as _ from 'lodash';
import * as moment from 'moment';
@Component({
    selector: 'app-renew-subscription',
    templateUrl: './renew-subscription.component.html',
    styleUrls: ['./renew-subscription.component.css']
})
export class RenewSubscriptionComponent extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    submited: boolean = false;
    isLoading: boolean;
    selectedModel: GetSubscriptionInput;
    model = new GetSubscriptionInput();
    startDate: Date = new Date();
    endDate = new Date();
    editions: SubscribableEditionComboboxItemDto[] = [];
    @Input() input: GetSubscriptionInput;
    @Input() tenantName: string;
    invoiceDate = new Date(); 

    subscriptionUtcDate: Date;
    _subscriptionDate: Date;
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
    expired: boolean;
    
    isPaid: boolean;

    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _tenantService: TenantServiceProxy,
        private _commonLookupService: CommonLookupServiceProxy,
        private _promotionService: PromotionServiceProxy,
        private _promotionCampaignService: PromotionCampaignServiceProxy,

    ) {
        super(injector);
    }

    ngOnInit() {
        this.initVariable();
        this.getDetail();
    }

    getDetail() {
        this.isLoading = true;
        this._tenantService.getTenantSubscription(this.input.id)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe(x => {
                this.selectedModel = x;
                this.calculateRemainingDays();
                this.setRenewUpgradeInfo();
                this.setDate();
            });
    }

    private initVariable() {

        this.model = new GetSubscriptionInput();
        this.active = true;
        this.submited = false;
        this.model.tenantId = this.input.tenantId;
        this.model.id = this.input.id;
        this.model.packageId = this.input.packageId;
        this.subscriptionDate = new Date();
        this.model.duration = 1;
        this.model.durationType = 1;

        if (this.input.unlimited) {
            this.model.editionId = this.input.editionId;          
            this.model.unlimited = this.input.unlimited;
            this.model.showWarning = this.input.showWarning;
            this.model.isTrail = this.input.isTrail;
            this.startDate = this.toLocalDate(this.model.startDate);
            this.invoiceDate = this.toLocalDate(this.model.invoiceDate);
            this.endDate = new Date(this.startDate.getFullYear(), this.startDate.getMonth() + this.model.duration, this.startDate.getDate(), this.startDate.getHours(), this.startDate.getMinutes(), this.startDate.getMilliseconds());
        }
        else {

            this.model.editionId = this.input.editionId;          
            this.model.unlimited = this.input.unlimited;
            this.model.showWarning = this.input.showWarning;
            this.model.isTrail = false;
                        
            this.getDefaultPromotion();           
        }
        this.getEdition(this.model.packageId);

    }

    calculateRemainingDays() {
        if (this.model.unlimited || !this.selectedModel || this.selectedModel.unlimited) return;

        let subscriptionDate = new Date(this.subscriptionDate.toDateString());

        let invoiceDate = this.toLocalDate(this.selectedModel.invoiceDate ? this.selectedModel.invoiceDate.startOf('day') : this.selectedModel.startDate.startOf('day'));
        let startDate = invoiceDate > subscriptionDate ? invoiceDate : subscriptionDate;
        let endDate = this.toLocalDate(this.selectedModel.endDate.endOf('day'));
        this.expired = this.subscriptionDate > endDate;

        this.remainingDays = this.getTotalDays(startDate, endDate);

        this.freeRemainingDays = 0;
        if (this.selectedModel.subscriptionPromotions && this.selectedModel.subscriptionPromotions.length) {

            let subscriptionFreeExtraMonths = this.selectedModel.subscriptionPromotions.filter(s => s.promotionType == 2);

            if (subscriptionFreeExtraMonths) {
                this.upgradeFromFreeMonths = subscriptionFreeExtraMonths.reduce((total, p) => { return total + p.value }, 0);
                var freeEndDate = this.toLocalDate(this.selectedModel.startDate.add(this.upgradeFromFreeMonths, 'M').add(-1, 'd').endOf('day'));
                this.freeRemainingDays = this.getTotalDays(subscriptionDate, freeEndDate);
            }
        }

    }

    setRenewUpgradeInfo() {
        if (this.model.unlimited || !this.selectedModel || this.selectedModel.unlimited || !this.model.editionId) return;

        //expired
        if (this.expired) {
            this.startDate = this.subscriptionDate;
        }
        else if (this.selectedModel.isTrail) {
            this.startDate = this.toLocalDate(this.selectedModel.endDate);
        }
        else {
            let renew = this.selectedModel.editionId == this.model.editionId;

            if (renew) {
                this.startDate = this.toLocalDate(this.selectedModel.endDate.add(1, 'd'));
                this.model.duration = 1;
                this.model.durationType = 1;
            }
            else if (this.freeRemainingDays > 0) {
                this.startDate = this.toLocalDate(this.selectedModel.startDate);
                this.model.duration = 1;
                this.model.durationType = 1;
            }
            else if (this.remainingDays >= 365) {
                this.startDate = this.toLocalDate(this.selectedModel.startDate);
                this.model.duration = 1;
                this.model.durationType = 1;
            }
            else {

                let addFreeMonth = 0;
                let freeMonthPromotions = this.model.subscriptionPromotions ? this.model.subscriptionPromotions.filter(f => f.promotionType == 2) : undefined;
                if (freeMonthPromotions) addFreeMonth = freeMonthPromotions.reduce((total, p) => { return total + p.value }, 0);

                if (addFreeMonth > 0 && this.upgradeFromFreeMonths > 0 && addFreeMonth > this.upgradeFromFreeMonths) {
                    this.startDate = new Date(this.subscriptionDate.getFullYear(), this.subscriptionDate.getMonth() - this.upgradeFromFreeMonths, this.subscriptionDate.getDate(), this.subscriptionDate.getHours(), this.subscriptionDate.getMinutes(), this.subscriptionDate.getSeconds(), this.subscriptionDate.getMilliseconds());
                }
                else {
                    this.startDate = this.subscriptionDate;
                }

                this.model.duration = this.remainingDays;
                this.model.durationType = 3;
            }
        }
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

                let selectedEdition = result.items.find(f => +f.value == this.model.editionId);
                if (selectedEdition) this.isPaid = selectedEdition.isPaid;
            });
    }


    close(form?: NgForm) {
        this.active = false;
        this.saving = false;      
        this.model.isTrail = false;
        this.bsModalRef.hide();
        form.reset();

    }

    getDefaultPromotion(callBack?: () => void) {

        if (!this.model.packageId) return;

        this.isLoading = true;
        let date = this.subscriptionDate ? this.subscriptionDate : this.startDate;

        let subscriptionId = this.input.id ? this.input.id : undefined;

        this._promotionService.getDefaultPromotion(subscriptionId, moment(this.toUTCDate(date)), this.model.packageId)
            .pipe(finalize(() => this.isLoading = false))
            .subscribe(x => {

                this.defaultPromotion = x;
                this.mapPromotion();

                if (callBack) callBack();
            });
    };

    mapPromotion() {

        if (!this.defaultPromotion) return;

        this.model.subscriptionPromotions = [];
        let subscriptionPromotions: SubscriptionPromotionInput[] = [];

        let isEligibleWithOther = false;
        if (this.defaultPromotion.renewablePromotions && this.defaultPromotion.renewablePromotions.length) {
            this.defaultPromotion.renewablePromotions.map(p => {
                let promotion = this.mapPromotionInput(p);

                if (p.isSpecificPackage && p.campaignEditionPromotions && this.model.editionId) {
                    let find = p.campaignEditionPromotions.find(f => f.editionId == this.model.editionId);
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
                this.model.subscriptionPromotions = subscriptionPromotions.concat(extraPromotions);
            }
            else {
                let allPromotions = subscriptionPromotions.concat(extraPromotions);

                let maxValue = allPromotions.sort((a, b) => b.value - a.value)[0];
                this.model.subscriptionPromotions.push(maxValue);
            }
        }
        else {
            this.model.subscriptionPromotions = subscriptionPromotions;
        }

        this.setDate();
    }

    getExtraPromotionHeper() {

        if (!this.defaultPromotion) return [];

        let result: SubscriptionPromotionInput[] = [];

        if (this.defaultPromotion.specificPackagePromotions && this.defaultPromotion.specificPackagePromotions.length) {
            let promotion: SubscriptionPromotionInput;

            if (this.model.editionId) {
                let promotions = this.defaultPromotion.specificPackagePromotions.reduce((r, p) => r.concat(p.campaignEditionPromotions.filter(f => f.editionId == this.model.editionId)), []);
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

    onPackageChange(param?: any) {
        this.getEdition(param);
        this.getDefaultPromotion();
    }


    save(form: NgForm): void {

        this.submited = true;
        this.saving = true;

        if (form.invalid || !this.model.editionId) {
            this.saving = false;
            return;
        }
        if (this.model.duration == 0 && !this.model.unlimited && !this.model.isTrail) {
            this.saving = false;
            return;
        }

        if (this.invalidPromotion) {
            this.saving = false;
            return;
        }

        if (this.model.unlimited) {
            this.model.unlimited = true;
            this.model.subscriptionDate = moment(this.toUTCDate(this.subscriptionDate));
            this.model.startDate = moment(this.toUTCDate(this.subscriptionDate));
            this.model.endDate = null;
            this.model.durationType = null;
            this.model.duration = null;
            this.model.invoiceDate = null;
            this.model.subscriptionPromotions = [];
        }
        else {
            this.model.startDate = moment(this.toUTCDate(this.startDate));
            this.model.endDate = moment(this.toUTCDate(this.endDate));
            this.model.invoiceDate = moment(this.toUTCDate(this.invoiceDate));
            this.model.subscriptionDate = moment(this.toUTCDate(this.subscriptionDate));
        }

        this.model.id = this.input.id;
        if (this.model.unlimited) {
            this.model.isTrail = false;
        }
        else if (!this.model.unlimited) {
            this.model.showWarning = false;
        }

        this._tenantService.renewSubscription(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close(form);
                this.modalSave.emit(true);
            });
    }

    onPromotionChange(selected: SubscriptionPromotionInput, event?: GetPackagePromotionListDto,) {

        if (event) {
            selected.promotionType = +event.promotionType;
            selected.value = event.promotionType == 1 ? event.discountRate : event.extraMonth;
            selected.promotionName = event.promotionName;
            selected.isTrial = event.isTrial;

            if (event.isTrial) this.model.isTrail = true;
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

        if (this.model.subscriptionPromotions && this.model.subscriptionPromotions.length) {
            let specificPromotions = this.model.subscriptionPromotions.filter(f => f.isSpecificPackage);
            if (specificPromotions && specificPromotions.length) {
                specificPromotions.map(m => {
                    let find = m.campaignEditionPromotions.find(f => f.editionId == this.model.editionId);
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

        if (this.selectedModel) {
            this.setRenewUpgradeInfo();
        }       
    }
    
    setDate() {
        
        let addFreeMonth = 0;
        let freeMonthPromotions = this.model.subscriptionPromotions ? this.model.subscriptionPromotions.filter(f => f.promotionType == 2 && f.promotionId && f.value) : undefined;

        if (freeMonthPromotions) addFreeMonth = freeMonthPromotions.reduce((total, p) => { return total + p.value }, 0);

        this.invoiceDate = new Date(this.startDate.getFullYear(), this.startDate.getMonth() + addFreeMonth, this.startDate.getDate(), this.startDate.getHours(), this.startDate.getMinutes(), this.startDate.getMilliseconds());

        let addYear = this.model.durationType == 1 ? this.model.duration : 0;
        let addMonth = this.model.durationType == 2 ? this.model.duration : 0;
        let addDay = this.model.durationType == 3 ? this.model.duration : 0;

        this.endDate = new Date(this.invoiceDate.getFullYear() + addYear, this.invoiceDate.getMonth() + addMonth, this.invoiceDate.getDate() + addDay - 1, this.invoiceDate.getHours(), this.invoiceDate.getMinutes(), this.invoiceDate.getMilliseconds());
    }

    addPromotion() {
        if (!this.model.subscriptionPromotions) this.model.subscriptionPromotions = [];

        let promotion = new SubscriptionPromotionInput();
        this.model.subscriptionPromotions.push(promotion);
    }

    removePromotion(index) {

        let p = this.model.subscriptionPromotions[index];

        if (this.model.subscriptionPromotions) this.model.subscriptionPromotions.splice(index, 1);

        if (p.promotionType == 2) this.setDate();
    }

    onSubscriptionDateChange(event?) {
        
        if (this.selectedModel) {
            this.calculateRemainingDays();
        }
        else if (!this.oldSubscriptionDate || this.oldSubscriptionDate.toLocaleDateString() == this.startDate.toLocaleDateString()) {
            this.startDate = this.subscriptionDate;
        }

        if (this.model.packageId) {
            this.getDefaultPromotion(() => this.setRenewUpgradeInfo());
        }
        else {
            this.setRenewUpgradeInfo();
        }

        this.oldSubscriptionDate = this.subscriptionDate;

    }

    onStartDateChange(event?) {
        this.setDate();
    }
    
    onCampaignChange(promotion: SubscriptionPromotionInput) {

        if (!this.model.editionId) return;

        if (promotion.campaignId) {
            this.isLoading = true;
            this._promotionCampaignService.getPromotion(promotion.campaignId, this.model.editionId)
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

            if (event.isTrial) this.model.isTrail = true;
        }
        else {
            selected.promotionType = undefined;
            selected.value = 0;
            selected.promotionName = "";
            selected.isTrial = false;
        }

        if (this.model.editionId && selected.editionId == this.model.editionId) {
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
        return this.model.subscriptionPromotions && this.model.subscriptionPromotions.length && this.model.subscriptionPromotions.find(f => !f.promotionId) != undefined;
    }

}
