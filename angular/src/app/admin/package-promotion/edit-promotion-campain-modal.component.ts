import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';

import { PromotionServiceProxy, PromotionDto, CommonLookupServiceProxy, PromotionCampaignDto, PromotionCampaignServiceProxy, PromotionCampaignEditionDto, PackageServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BsModalRef } from 'ngx-bootstrap';
import * as moment from 'moment';
import { unescape } from 'lodash';
import { Guid } from 'guid-typescript';


@Component({
    selector: 'edit-promotion-campain-modal',
    templateUrl: './edit-promotion-campain-modal.component.html',
})
export class EditPromotionCampainModalComponent extends AppComponentBase implements OnInit {

    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    isSubmitted: boolean = false;
    model: PromotionCampaignDto = new PromotionCampaignDto();
    startDate: Date = new Date();
    endDate = new Date();
    editions: any[];
    selectedModel: any;
    selectedEdition: any;
    packageItems: Array<any> = [];
    
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _packageService: PackageServiceProxy,
        private _service: PromotionCampaignServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.getDetail();
    }

    getDetail() {
        this.model = new PromotionCampaignDto();
        this.loading = true;
        this._service.getDetail(this.selectedModel.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.model = result;
                this.startDate = this.toLocalDate(result.startDate);
                this.endDate = this.toLocalDate(result.endDate);
                result.promotionEditions.map(s => {
                    let item = {
                        id: s.id,
                        editionId: s.editionId,
                        editionName: s.editionName,
                        sortOrder: s.sortOrder,
                        promotionId: s.promotionId,
                    }
                    this.packageItems.push(item);
                });
            });
    }

    initModel() {
        this.model = new PromotionCampaignDto();
        this.model.campaignType = 0;
        this.isSubmitted = false;
    }

    private save(form): void {
        this.saving = true;
        this.model.endDate = moment(this.toUTCDate(this.endDate));
        this.model.startDate = moment(this.toUTCDate(this.startDate));
       
        if (this.model.isSpecificPackage) {
            this.model.promotionId = undefined;
            this.model.promotionEditions = [];
            this.packageItems.map(t => {
                let item = PromotionCampaignEditionDto.fromJS({
                    id: t.id,
                    editionId: t.editionId,
                    editionName: undefined,
                    sortOrder: t.sortOrder,
                    promotionId: t.promotionId,
                    promotionName: undefined,
                });
                this.model.promotionEditions.push(item);
            });

        } else {
            this.model.packageId = undefined;
            this.model.promotionEditions = undefined;
        }
        this._service.update(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(this.model);
                this.close();
            });
    }

    close(): void {
        this.bsModalRef.hide();
    }

    selectedPackageChange(param?: any) {
        if (param == undefined || param == null) { this.packageItems = undefined; return };
        this.setPackageEditions(param);
    }
    changeValue() {
        if (this.model.isSpecificPackage) {
            this.model.promotionId = undefined;
        } else {
            this.model.packageId = undefined;
            this.model.promotionEditions = undefined;
            this.packageItems = [];
        }
    }
    setPackageEditions(id: any) {
        this.loading = true;
        this.packageItems = [];
        this._packageService.getPackageEditions(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                result.items.map(s => {
                    let item = {
                        id: undefined,
                        editionId: s.editionId,
                        editionName: s.editionName,
                        sortOrder: s.sortOrder,
                        promotionId: undefined,
                    }
                    this.packageItems.push(item);
                });
            });
    }
    onSubmit(form: NgForm) {
        this.isSubmitted = true;
        if (!this.model.isSpecificPackage && !this.model.promotionId) {
            return;
        }

        if (this.model.campaignType == undefined) return;

        if (this.model.isSpecificPackage && !this.model.packageId && this.model.promotionEditions == undefined) {
            return;
        }
       
        if (this.validationPackage) {
            return;
        }

        if (form.valid && this.startDate && this.endDate) {
            this.save(form);
        }
    }

    get validationPackage(): boolean {

        if (this.model.isSpecificPackage) {
            return !this.packageItems || !this.packageItems.length || !this.packageItems.find(t => t.promotionId != undefined && t.promotionId != Guid.EMPTY);
        }
        else {
            return !this.model.promotionId;
        }

    }

}

