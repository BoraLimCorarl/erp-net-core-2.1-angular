import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { BillInvoiceSettingServiceProxy, BillInvoiceSettingInputOutput, BillInvoiceSettingInputOutputSettingType, SettingType } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { ItemComboComponent } from '@app/main/shared/item-combo.component';
import * as moment from 'moment';


@Component({
    selector: 'billInvoiceSettingModal',
    templateUrl: './bill-invoice-setting-modal.component.html',
})
export class BillInvoiceSettingModalComponent extends AppComponentBase implements OnInit{
    locationId: any;
    @ViewChild('itemCombo') itemCombo: ItemComboComponent;
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    isSubmitted: boolean = false;

    model: BillInvoiceSettingInputOutput;   
    settingType: SettingType;

    constructor(
        injector: Injector,
        private _settingService: BillInvoiceSettingServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.initModel();
    }

    getModel(settingType: SettingType) {
        this.saving = true;

        this._settingService.getDetail(settingType)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                if (result != undefined && result.id != undefined) {
                    this.model = new BillInvoiceSettingInputOutput();
                    this.model.init(result);
                }
                else {
                    this.initModel();
                }
            });
    }

    initModel() {
        this.model = new BillInvoiceSettingInputOutput();
        this.model.settingType = Number(this.settingType);
        this.model.referenceSameAsGoodsMovement = true;
    }
    
    public show(settingType: SettingType) {
        this.settingType = settingType;
        this.getModel(settingType);

        this.active = true;
        this.modal.show();
    }

    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        
        this._settingService.createOrUpdate(this.model)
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

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;

        if (form.valid ) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.initModel();
        this.isSubmitted = false;
       
    }
    
}

