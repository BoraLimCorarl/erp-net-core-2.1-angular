import { Component, OnInit, Output, EventEmitter, Injector, ChangeDetectorRef, Input } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { PropertyDetailOutput, PropertyFormulaServiceProxy, GetDetailPropertyFormulaOutput, BOMServiceProxy, GetBomOutput, GetBomItemOutput } from '@shared/service-proxies/service-proxies';
import { NgForm } from '@angular/forms';
@Component({
    selector: 'app-view-bom',
    templateUrl: './view-bom.component.html',
    styleUrls: ['./view-bom.component.css']
})
export class ViewBOMComponent extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    autoItemCode = false;
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    model: GetBomOutput;
    propertyId: number;
    loading: boolean;
    property: PropertyDetailOutput;
    seperators: any = [];
    seperator = "None";
    itemObj: any;
    id?: string;
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private cdref: ChangeDetectorRef,
        private _bomService: BOMServiceProxy,

    ) {
        super(injector);
    }
    ngOnInit() {
        this.initVariable();

    }
    getSelectedPropertyChange(param) {
        this.itemObj = param;
    }
    private initVariable() {
        this.active = true;
        this.model = new GetBomOutput();
        this.model.bomItems = Array<GetBomItemOutput>();

        this.autoItemCode = this.appSession.tenant.autoItemCode;
        if (this.id != null) {
            this.getDetail();
        }
    }
    close(form?: NgForm) {
        this.active = false;
        this.bsModalRef.hide();
        form.reset();
    }
    getDetail() {
        if (this.id != null) {
            this._bomService.getDetail(this.id).subscribe((result) => {
                this.model = result;  
                 this.model.bomItems = result.bomItems;                       
                this.loading = false;
            });
        }
    }
}
