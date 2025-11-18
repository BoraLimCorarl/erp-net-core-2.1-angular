import { Component, ElementRef, EventEmitter, Injector, OnInit, Output, ViewChild } from '@angular/core';
import { NgForm } from '@angular/forms';
import { AppComponentBase } from '@shared/common/app-component-base';
import { LabTestRequestDetailOutput, LabTestRequestServiceProxy, UpdateLabTestRequestInput, QCSampleDetailOutput } from '@shared/service-proxies/service-proxies';
import { ModalDirective, BsModalService } from 'ngx-bootstrap';
import { finalize } from 'rxjs/operators';
import * as moment from 'moment';
import { FindQCSampleComponent } from '../qc-sample/find-qc-sample/find-qc-sample.component';
import { ActivatedRoute } from '../../../../node_modules/@angular/router';
import { appModuleAnimation } from '../../../shared/animations/routerTransition';

@Component({
    selector: 'editLabTestRequest',
    templateUrl: './edit-lab-test-request.component.html',
    styleUrls: ['./lab-test-request.component.css'],
    animations: [appModuleAnimation()]
})
export class EditLabTestRequestComponent extends AppComponentBase implements OnInit{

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
    modelEdit: UpdateLabTestRequestInput;
    model: LabTestRequestDetailOutput;
    date: Date = new Date();
    sampleId: string;

    constructor(
        injector: Injector,
        private modalService: BsModalService,
        private _route: ActivatedRoute,
        private _labTestRequestService: LabTestRequestServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.modelEdit = new UpdateLabTestRequestInput();
        this.model = new LabTestRequestDetailOutput();
        this.id = this._route.snapshot.params['id'];
        this.getDetail();
    }


    getDetail() {
        this.saving = true;    
        this._labTestRequestService.getDetail(this.id)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.model = result;
                this.sampleId = result.sampleId;
                this.date = this.toLocalDate(this.model.date);
            });
    }

    public onShown(): void {
       // $(this.nameInput.nativeElement).focus();
    }

    validateData(): boolean {
        if (this.model.qcTestTemplateId == null || this.model.qcTestTemplateId == undefined || this.model.qcTestTemplateId <= 0) {
            return false;
        }
        if (this.model.qcSampleId == null || this.model.qcSampleId == undefined) {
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
        this.modelEdit.init(this.model);
        this.modelEdit.date = moment(this.toUTCDate(this.date));

        this._labTestRequestService.update(this.modelEdit)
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
