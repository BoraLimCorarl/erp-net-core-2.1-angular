import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective, BsModalService } from 'ngx-bootstrap';

import { LabTestResultServiceProxy, CreateLabTestResultInput, QCSampleDetailOutput, LabTestRequestDetailOutput, LabTestResultDetailInput, QCTestTemplateServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';
import { FindQCSampleComponent } from '../qc-sample/find-qc-sample/find-qc-sample.component';
import { appModuleAnimation } from '../../../shared/animations/routerTransition';
import { FindLabTestRequestComponent } from '../lab-test-request/find-lab-test-request/find-lab-test-request.component';
import { ActivatedRoute } from '../../../../node_modules/@angular/router';

@Component({
    selector: 'createLabTestResult',
    templateUrl: './create-lab-test-result.component.html',
    styleUrls: ['./lab-test-result.component.css'],
    animations: [appModuleAnimation()]
})
export class CreateLabTestResultComponent extends AppComponentBase implements OnInit{

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: CreateLabTestResultInput;
    date: Date = new Date();
    sampleId: string;
   
    constructor(
        injector: Injector,
        private modalService: BsModalService,
        private _route: ActivatedRoute,
        private _labTestResultService: LabTestResultServiceProxy,
        private _qcTestTemplateService: QCTestTemplateServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.initModel();
    }

    initModel() {
        this.date = new Date();
        this.model = new CreateLabTestResultInput();
        this.model.labTestResultDetails = [];
        this.sampleId = this._route.snapshot.queryParams['sampleId'];
        this.model.labTestRequestId = this._route.snapshot.queryParams['testId'];
        if (this._route.snapshot.queryParams['templateId']) this.getQCTestTemplates(this._route.snapshot.queryParams['templateId']);
    }
    
    validateData(): boolean {
        if (this.model.labTestRequestId == null || this.model.labTestRequestId == undefined) {
            return false;
        }

        return true;
    }

    private save(form, bool: boolean): void {

        if (!this.validateData()) return;

        this.saving = true;

        this.model.resultDate = moment(this.toUTCDate(this.date));

        this._labTestResultService.create(this.model)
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

    findLabTestRequest() {
        let modalRef = this.modalService.show(
            FindLabTestRequestComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-lg',
                initialState: {
                },
                ignoreBackdropClick: true,
            }
        );

        modalRef.content.onSelect.subscribe((r: LabTestRequestDetailOutput) => {
            this.sampleId = r.sampleId;
            this.model.labTestRequestId = r.id;
            this.getQCTestTemplates(r.qcTestTemplateId);
        });
    }

    getQCTestTemplates(id: number) {
        this.saving = true;
        this._qcTestTemplateService.getDetail(id)
            .pipe(finalize(() => this.saving = false))
            .subscribe(result => {
                this.model.detailEntry = result.detailEntryRequired;
                this.model.labTestResultDetails = [];
                if (result.detailEntryRequired) {
                    result.qcTestTemplateParameters.forEach(item => {
                        let detail = new LabTestResultDetailInput();
                        detail.limitReferenceNote = item.limitReferenceNoteOverride;
                        this.model.labTestResultDetails.push(detail);
                    });
                }
            });
    }

    public addLabTestResultDetail() {
        if (!this.model.labTestResultDetails) this.model.labTestResultDetails = [];
        this.model.labTestResultDetails.push(new LabTestResultDetailInput());
    }

    public removeLabTestResultDetail(index: number) {
        this.model.labTestResultDetails.splice(index, 1);
    }

    public deleteAllLabTestResultDetails() {
        this.model.labTestResultDetails = [];
    }
}

