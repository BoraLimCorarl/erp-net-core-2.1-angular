import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { ProductionLineServiceProxy, CreateOrUpdateProductionLineInput, ProductionLineDetailOutput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { ChartAccountComboComponent } from '../shared/chart-account-combo.component';

@Component({
    selector: 'editProductionLineModal',
    templateUrl: './edit-production-line-modal.component.html',
    styleUrls: ['./production-line.component.css']
})
export class EditProductionLineModalComponent extends AppComponentBase implements OnInit{

    textPlaceholder: string = this.l("SelectParentLocation");
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editProductionLineModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    id: number;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    modelEdit: CreateOrUpdateProductionLineInput;
    model: ProductionLineDetailOutput;
    accountobj: any;
    constructor(
        injector: Injector,
        private _productionLineService: ProductionLineServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.modelEdit = new CreateOrUpdateProductionLineInput();
        this.model = new ProductionLineDetailOutput();
    }

    public show(params: ProductionLineDetailOutput) {
        this.model = params;
        this.active = true;
        this.modal.show();
    }


    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.id = this.model.id;
        this.modelEdit.memo = this.model.memo;
        this.modelEdit.productionLineName = this.model.productionLineName;
        this._productionLineService.update(this.modelEdit)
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
        this.modelEdit = new CreateOrUpdateProductionLineInput();
        this.isSubmitted = false;
        this.parentLocation = false;
    }

}
