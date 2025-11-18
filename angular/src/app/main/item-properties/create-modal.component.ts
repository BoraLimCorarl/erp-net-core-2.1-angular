import {
    Component, ViewChild, Injector, Output,
    EventEmitter, ElementRef, OnInit, Input
} from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';
import { PropertyServiceProxy, CreatePropertyInput, CreatePropertyValueInput, PropertyValueServiceProxy, CreatePropertyValueDto, PropertyDetailOutput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { CustomValidators } from 'ng2-validation';
import { finalize } from 'rxjs/operators';
import { makeAnimationEvent } from '@angular/animations/browser/src/render/shared';
import { truncate } from 'lodash';

@Component({
    selector: 'createItemProperiesModal',
    templateUrl: './create-modal.component.html'
})
export class CreateItemPropertyModalComponent extends AppComponentBase implements OnInit{

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    valueFormLength: number = 1;//default 1
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;
    model: CreatePropertyInput;
    isCreatePropertyValue: boolean;
    modelPropertyValue: CreatePropertyValueDto;
    property: any;
    constructor(
        injector: Injector,
        private _itemPropertyService: PropertyServiceProxy,
        private _itemPropertyValueService: PropertyValueServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.modelPropertyValue = new CreatePropertyValueDto();

        this.model = new CreatePropertyInput();
        this.model.values = new Array(new CreatePropertyValueInput({
            value: "",
            netWeight: 0,
            isDefault : true,
            code: "",
            isBaseUnit: true,
            baseUnitId: null,
            factor: 0
        }));
    }

    public show(isCreatePropertyValue?: boolean, property?: PropertyDetailOutput) {
        this.isCreatePropertyValue = isCreatePropertyValue;
        this.property = property;
        this.modelPropertyValue = CreatePropertyValueDto.fromJS({
            propertyId: property != null ? property.id : null,
            value: "",
            grossWeight: 0,
            netWeight: 0
        });
        this.active = true;
        this.modal.show();
    }

    public onShown(): void {

    }
    public useIsItemGroupChange(param){
        if (param) {
            this.model.isUnit = false;
            this.model.isStandardCostGroup = false;
        }
    }
    public useIsUnitChange(param){
        if (param) {
            this.model.isItemGroup = false;
            this.model.isStandardCostGroup = false;
        }
    }

    isStandardCostGroupChange(event) {
        if (event) {
            this.model.isUnit = false;
            this.model.isItemGroup = false;
        }
    }

    private saveProperty(form: NgForm, bool: boolean): void {
        this.saving = true;
        this._itemPropertyService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(null);
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                }
            });
    }

    private savePropertyValue(form: NgForm, bool: boolean): void {
        this.saving = true;
        this._itemPropertyValueService.create(this.modelPropertyValue)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(null);
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                }
            });
    }

    close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }

    checkValuesList(): boolean{
        for (let i of this.model.values) {
            if (!i.value) {
                return true;
            }
        }
        return false;
    }

    // checkSelected(label: boolean) {
    //     this.model.values.forEach(x => {
    //         if(x.isDefault !== label) {
    //             x.isDefault = !label;
    //         }
    //     })
    //  }

    addValue(): void {
        this.model.values.push(new CreatePropertyValueInput({
            value: "",
            netWeight: 0,
            isDefault: false,
            code: "",
            isBaseUnit: true,
            baseUnitId: null,
            factor: 0
        }));
    }

    private deleteValue(index: number): void {
        if (this.model.values.length == 1) return;
        this.model.values.splice(index, 1);
    }
    
    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        let valid = this.checkValuesList();
        if (this.isCreatePropertyValue) {
            if (form.valid && this.modelPropertyValue.propertyId && this.modelPropertyValue.value) {
                this.savePropertyValue(form, bool);
            }
        } else {
            if (form.valid && !valid && this.model.values.length > 0) {
                this.saveProperty(form, bool);
            }
        }
    }

    private reset(form: NgForm) {
        //form.reset();
        this.model = new CreatePropertyInput();
        this.model.values = new Array(new CreatePropertyValueInput({
            value: "",
            netWeight: 0,
            isDefault : false,
            code: "",
            isBaseUnit: true,
            baseUnitId: null,
            factor: 0
        }));
        this.isSubmitted = false;

        this.modelPropertyValue = new CreatePropertyValueDto();
      
    }
    
}

