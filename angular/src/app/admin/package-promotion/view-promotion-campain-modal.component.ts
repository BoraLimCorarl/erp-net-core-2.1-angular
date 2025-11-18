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
    selector: 'view-promotion-campain-modal',
    templateUrl: './view-promotion-campain-modal.component.html',
})
export class ViewPromotionCampainModalComponent extends AppComponentBase implements OnInit {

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
                        promotionId: s.promotionId,
                        promotionName: s.promotionName
                    }
                    this.packageItems.push(item);
                });
            });
    }

    initModel() {
        this.model = new PromotionCampaignDto();
        this.isSubmitted = false;
    }

    

    close(): void {
        this.bsModalRef.hide();
    }


}

