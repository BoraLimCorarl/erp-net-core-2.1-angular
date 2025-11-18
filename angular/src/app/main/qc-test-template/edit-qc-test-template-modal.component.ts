import { Component, ElementRef, EventEmitter, Injector, OnInit, Output, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { AppComponentBase } from '@shared/common/app-component-base';
import { QCTestTemplateDetailOutput, QCTestTemplateServiceProxy, UpdateQCTestTemplateInput, QCTestTemplateParameterInput } from '@shared/service-proxies/service-proxies';
import { ModalDirective } from 'ngx-bootstrap';
import { finalize } from 'rxjs/operators';


@Component({
    selector: 'editQCTestTemplateModal',
    templateUrl: './edit-qc-test-template-modal.component.html',
    styleUrls: ['./qc-test-template.component.css']
})
export class EditQCTestTemplateModalComponent extends AppComponentBase implements OnInit{

    textPlaceholder: string = this.l("SelectParentLocation");
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editLocationModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    id: number;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    modelEdit: UpdateQCTestTemplateInput;
    model: QCTestTemplateDetailOutput;
  
    constructor(
        injector: Injector,
        private _qcTestTemplateService: QCTestTemplateServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.modelEdit = new UpdateQCTestTemplateInput();
        this.model = new QCTestTemplateDetailOutput();
    }

    public show(params: QCTestTemplateDetailOutput) {
        this.id = params.id;
        this.getDetail();
        this.active = true;
        this.modal.show();
    }

    getDetail(): void {
        this.saving = true;
        this._qcTestTemplateService.getDetail(this.id)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.model = result;
            });
    }

    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.init(this.model);

        this._qcTestTemplateService.update(this.modelEdit)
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
