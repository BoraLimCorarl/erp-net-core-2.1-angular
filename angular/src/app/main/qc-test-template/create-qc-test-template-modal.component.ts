import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { QCTestTemplateServiceProxy, CreateQCTestTemplateInput, QCTestTemplateParameterInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';


@Component({
    selector: 'createQCTestTemplateModal',
    templateUrl: './create-qc-test-template-modal.component.html',
    styleUrls: ['./qc-test-template.component.css']
})
export class CreateQCTestTemplateModalComponent extends AppComponentBase implements OnInit{

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: CreateQCTestTemplateInput;
   
    constructor(
        injector: Injector,
        private _qcTestTemplateService: QCTestTemplateServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.initModel();
    }

    initModel() {
        this.model = new CreateQCTestTemplateInput();
        this.model.testSource = 3;
    }
    
    public show() {
        this.active = true;
        this.initModel();
        this.modal.show();
    }

    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }
  
    private save(form, bool: boolean): void {
        this.saving = true;
        this._qcTestTemplateService.create(this.model)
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
        this.initModel();
        form.reset(this.model);
        this.isSubmitted = false;
        this.parentLocation = false;
    }

    public addParameter() {
        if (!this.model.qcTestTemplateParameters) this.model.qcTestTemplateParameters = [];
        this.model.qcTestTemplateParameters.push(new QCTestTemplateParameterInput());
    }

    public removeParameter(index: number) {
        this.model.qcTestTemplateParameters.splice(index, 1);
    }

    public deleteAllParameters() {
        this.model.qcTestTemplateParameters = [];
    }
    
}

