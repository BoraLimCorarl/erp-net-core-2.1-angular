import { Component, OnInit, Output, EventEmitter, Injector, ChangeDetectorRef, Input } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { PropertyDetailOutput, PropertyFormulaServiceProxy, GetDetailPropertyFormulaOutput } from '@shared/service-proxies/service-proxies';
import { NgForm } from '@angular/forms';
@Component({
    selector: 'app-view-item-code-formula',
    templateUrl: './view-item-code-formula.component.html',
    styleUrls: ['./view-item-code-formula.component.css']
})
export class ViewItemCodeFormulaComponent extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    autoItemCode = false;
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    model: GetDetailPropertyFormulaOutput;
    propertyId: number;
    loading: boolean;
    property: PropertyDetailOutput;
    seperators: any = [];
    seperator = "None";
    itemObj: any;
    @Input() id?: number;
    @Input() isUpdate: boolean;
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private cdref: ChangeDetectorRef,
        private _itemPorpertyService: PropertyFormulaServiceProxy,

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
        this.model = new GetDetailPropertyFormulaOutput();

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
            this._itemPorpertyService.getDetail(this.id).subscribe((result) => {
                this.model = result;                         
                this.loading = false;
            });
        }
    }
}
