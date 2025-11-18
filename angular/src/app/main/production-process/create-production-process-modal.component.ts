import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { ProductionProcessServiceProxy, CreateOrUpdateProductionProcessInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';


@Component({
    selector: 'createProductionProcessModal',
    templateUrl: './create-production-process-modal.component.html',
    styleUrls: ['./production-process.component.css']
})
export class CreateProductionProcessModalComponent extends AppComponentBase implements OnInit{

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: CreateOrUpdateProductionProcessInput;
   
    constructor(
        injector: Injector,
        private _productionProcessService: ProductionProcessServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.initModel();
    }

    initModel() {
        this.model = new CreateOrUpdateProductionProcessInput();
        this.model.productionProcessType = 0;
        this.model.sortOrder = 1;
        if(!this.hasAccountingFeature) this.model.accountId = this.appSession.tenant.rawProductionAccountId;
    }
    
    public show() {
        this.active = true;
        this.initModel();
        this.modal.show();
    }

    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }
    getAccountId(id: any) {
        this.model.accountId = id;
    }
    private save(form, bool: boolean): void {
        this.saving = true;
        this._productionProcessService.create(this.model)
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
        if (form.valid && this.model.accountId) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        //form.reset();
        this.initModel();
        this.isSubmitted = false;
        this.parentLocation = false;
    }
    
}

