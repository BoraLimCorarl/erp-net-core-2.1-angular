import { Component, ElementRef, EventEmitter, Injector, OnInit, Output, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { AppComponentBase } from '@shared/common/app-component-base';
import { LabTestRequestDetailOutput, LabTestResultDetailInput, LabTestResultDetailOutput, LabTestResultServiceProxy, QCTestTemplateServiceProxy, UpdateLabTestResultInput } from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { BsModalService, ModalDirective } from 'ngx-bootstrap';
import { finalize } from 'rxjs/operators';
import { ActivatedRoute } from '../../../../node_modules/@angular/router';
import { appModuleAnimation } from '../../../shared/animations/routerTransition';
import { FindLabTestRequestComponent } from '../lab-test-request/find-lab-test-request/find-lab-test-request.component';

@Component({
    selector: 'editLabTestResult',
    templateUrl: './edit-lab-test-result.component.html',
    styleUrls: ['./lab-test-result.component.css'],
    animations: [appModuleAnimation()]
})
export class EditLabTestResultComponent extends AppComponentBase implements OnInit{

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
    modelEdit: UpdateLabTestResultInput;
    model: LabTestResultDetailOutput;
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
        this.modelEdit = new UpdateLabTestResultInput();
        this.model = new LabTestResultDetailOutput();
        this.id = this._route.snapshot.params['id'];
        this.getDetail();
    }


    getDetail() {
        this.saving = true;    
        this._labTestResultService.getDetail(this.id)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.model = result;
                this.sampleId = this.model.sampleId;
                this.date = this.toLocalDate(this.model.resultDate);
            });
    }

    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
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
        this.modelEdit.init(this.model);
        this.modelEdit.resultDate = moment(this.toUTCDate(this.date));

        this._labTestResultService.update(this.modelEdit)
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

    close(form: NgForm): void {
        this.active = false;
        this.reset(form);
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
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
