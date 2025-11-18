import { Component, ElementRef, EventEmitter, Injector, OnInit, Output, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { AppComponentBase } from '@shared/common/app-component-base';
import { QCSampleDetailOutput, QCSampleServiceProxy, UpdateQCSampleInput } from '@shared/service-proxies/service-proxies';
import { ModalDirective } from 'ngx-bootstrap';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';

@Component({
    selector: 'editQCSampleModal',
    templateUrl: './edit-qc-sample-modal.component.html',
    styleUrls: ['./qc-sample.component.css']
})
export class EditQCSampleModalComponent extends AppComponentBase implements OnInit{

    textPlaceholder: string = this.l("SelectParentLocation");
    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('editLocationModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    id: string;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    modelEdit: UpdateQCSampleInput;
    model: QCSampleDetailOutput;
    date: Date = new Date();

    constructor(
        injector: Injector,
        private _qcSampleService: QCSampleServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.modelEdit = new UpdateQCSampleInput();
        this.model = new QCSampleDetailOutput();
    }

    public show(params: QCSampleDetailOutput) {
        this.id = params.id;
        this.getDetail();
        this.active = true;
        this.modal.show();
    }

    getDetail() {
        this.saving = true;    
        this._qcSampleService.getDetail(this.id)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.model = result;
                this.date = this.toLocalDate(this.model.sampleDate);
            });
    }

    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.modelEdit.init(this.model);
        this.modelEdit.sampleDate = moment(this.toUTCDate(this.date));

        this._qcSampleService.update(this.modelEdit)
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

}
