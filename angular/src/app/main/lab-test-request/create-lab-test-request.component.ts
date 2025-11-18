import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective, BsModalService } from 'ngx-bootstrap';

import { LabTestRequestServiceProxy, CreateLabTestRequestInput, QCSampleDetailOutput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';
import { FindQCSampleComponent } from '../qc-sample/find-qc-sample/find-qc-sample.component';
import { appModuleAnimation } from '../../../shared/animations/routerTransition';

@Component({
    selector: 'createLabTestRequest',
    templateUrl: './create-lab-test-request.component.html',
    styleUrls: ['./lab-test-request.component.css'],
    animations: [appModuleAnimation()]
})
export class CreateLabTestRequestComponent extends AppComponentBase implements OnInit{

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: CreateLabTestRequestInput;
    date: Date = new Date();
    sampleId: string;
   
    constructor(
        injector: Injector,
        private modalService: BsModalService,
        private _labTestRequestService: LabTestRequestServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.initModel();
    }

    initModel() {
        this.model = new CreateLabTestRequestInput();
        this.model.labTestType = 1;
        this.date = new Date();
    }
    
    validateData(): boolean {
        if (this.model.qcTestTemplateId == null || this.model.qcTestTemplateId == undefined || this.model.qcTestTemplateId <= 0) {
            return false;
        }
        if(this.model.qcSampleId == null || this.model.qcSampleId == undefined) {
            return false;
        }
        if (this.model.labTestType == 1 && (!this.model.labId || this.model.labId == null || this.model.labId == undefined)) {
            return false;
        }

        return true;
    }

    private save(form, bool: boolean): void {

        if (!this.validateData()) return;

        this.saving = true;

        this.model.date = moment(this.toUTCDate(this.date));

        this._labTestRequestService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(null);
                if (bool) {
                    this.reset(form);
                } else {
                    this.backToPrevious();
                }
            });
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid) {
            this.save(form, bool);
        }
    }

    close(form: NgForm): void {
        this.active = false;
        this.reset(form);
        this.backToPrevious();
    }

    private reset(form: NgForm) {
        this.initModel();
        form.reset(this.model);
        this.isSubmitted = false;
        this.parentLocation = false;
    }

    findQCSample() {
        let modalRef = this.modalService.show(
            FindQCSampleComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSelect.subscribe((r: QCSampleDetailOutput) => {
            this.sampleId = r.sampleId;
            this.model.qcSampleId = r.id;
        });
    }
}

