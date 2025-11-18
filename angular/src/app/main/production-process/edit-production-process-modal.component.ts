import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { LocationServiceProxy, CreateLocationInput, UpdateLocationInput, ProductionProcessServiceProxy, CreateOrUpdateProductionProcessInput, ProductionProcessDetailOutput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { ChartAccountComboComponent } from '../shared/chart-account-combo.component';

@Component({
    selector: 'editProductionProcessModal',
    templateUrl: './edit-production-process-modal.component.html',
    styleUrls: ['./production-process.component.css']
})
export class EditProductionProcessModalComponent extends AppComponentBase implements OnInit{

    textPlaceholder: string = this.l("SelectParentLocation");
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('chartAccount') chartAccount: ChartAccountComboComponent;
    @ViewChild('editLocationModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    id: number;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    modelEdit: CreateOrUpdateProductionProcessInput;
    model: ProductionProcessDetailOutput;
    accountobj: any;
    constructor(
        injector: Injector,
        private _productionProcessService: ProductionProcessServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.modelEdit = new CreateOrUpdateProductionProcessInput();
        this.model = new ProductionProcessDetailOutput();
    }

    public show(params: ProductionProcessDetailOutput) {
        this.model = params;
        this.accountobj = params.account;
        setTimeout(() => {
            this.chartAccount.addAccount(this.accountobj);
        }, 10);
        this.active = true;
        this.modal.show();
    }

    getAccountId(id: any) {
        this.model.accountId = id;
    }

    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.id = this.model.id;
        this.modelEdit.accountId = this.model.accountId;
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.sortOrder = this.model.sortOrder;
        this.modelEdit.processName = this.model.processName;
        this.modelEdit.useStandard = this.model.useStandard;
        this.modelEdit.productionProcessType = +this.model.productionProcessType;
        this.modelEdit.isRequiredProductionPlan = this.model.isRequiredProductionPlan;
        this._productionProcessService.update(this.modelEdit)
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
        if (form.valid) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.modelEdit = new CreateOrUpdateProductionProcessInput();
        this.isSubmitted = false;
        this.parentLocation = false;
    }

}
