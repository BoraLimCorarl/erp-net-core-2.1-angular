import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { QCSampleServiceProxy, CreateQCSampleInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';

@Component({
    selector: 'createQCSampleModal',
    templateUrl: './create-qc-sample-modal.component.html',
    styleUrls: ['./qc-sample.component.css']
})
export class CreateQCSampleModalComponent extends AppComponentBase implements OnInit{

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: CreateQCSampleInput;
    date: Date = new Date();
   
    constructor(
        injector: Injector,
        private _qcSampleService: QCSampleServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.initModel();
    }

    initModel() {
        this.model = new CreateQCSampleInput();
        this.date = new Date();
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

        this.model.sampleDate = moment(this.toUTCDate(this.date));

        this._qcSampleService.create(this.model)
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
    
}

