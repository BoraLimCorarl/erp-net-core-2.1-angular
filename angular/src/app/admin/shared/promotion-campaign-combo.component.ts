import { Component, ElementRef, EventEmitter, Injector, Input, OnInit, Output, OnChanges, SimpleChanges, SimpleChange } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { PromotionCampaignServiceProxy, FindPromotionCampaignInput, GetPromotionCampaignListDto } from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
@Component({
    selector: 'promotion-campaign-combo',
    template:
    `<ng-select
        name="{{name}}"
        [(ngModel)]="selectedModel"
        (ngModelChange)="selectedModelChange.emit($event)"
        [ngClass]="{'select-error': isValidate}"
        (change)="selectChange($event)"
        [items]="models"
        bindValue="id"    
        bindLabel="displayName">
    </ng-select>`
})
export class PromotionCampaignComboComponent extends AppComponentBase implements OnInit, OnChanges {

   
    models: GetPromotionCampaignListDto[] = [];

    @Input() name: any;
    @Input() date: Date | undefined;
    @Input() editionId: number | undefined;
    @Input() campaignType: any | undefined;
    @Input() isValidate: false;
    @Input() selectedModel: any | undefined;
    @Output() selectedModelChange: EventEmitter<any> = new EventEmitter<any>();
    @Output() selectedItemChange: EventEmitter<any> = new EventEmitter<any>();
    filter: FindPromotionCampaignInput = new FindPromotionCampaignInput();
    loaded: boolean;

    constructor(
        private _promotionService: PromotionCampaignServiceProxy,
        injector: Injector) {
        super(injector);

    }

    ngOnInit(): void {
        this.getList();
        this.loaded = true;
    }

    ngOnChanges(changes: SimpleChanges) {
      
        const date: SimpleChange = changes.date;
        if (date && (date.currentValue != date.previousValue)) {
            if(this.loaded) this.getList();
        }

        const edition: SimpleChange = changes.editionId;
        if (edition && (edition.currentValue != edition.previousValue)) {
            if (this.loaded) this.getList();
        }
    }

    selectChange(option: any) {      
        this.selectedItemChange.emit(option);    
    }

    getList() {
        this.filter.isActive = true;
        this.filter.date = this.date ? moment(this.toUTCDate(this.date)) : undefined;
        this.filter.editionId = this.editionId;
        this.filter.campaignType = this.campaignType;
        this._promotionService.find(this.filter).subscribe(result => {
            this.models = result.items.map(t => {
                let campaign = t;
                campaign['displayName'] = t.name + "(" + t.startDate.format('MM/DD/YYYY') + " - " + t.endDate.format('MM/DD/YYYY') + ")";
                return campaign;
            });
        });
    }

}
