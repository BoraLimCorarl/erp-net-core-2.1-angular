import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';

import { FeatureServiceProxy, FeatureDto, CommonLookupServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BsModalRef } from 'ngx-bootstrap';


@Component({
    selector: 'editFeatureModal',
    templateUrl: './edit-feature-modal.component.html',
})
export class EditFeatureModalComponent extends AppComponentBase implements OnInit {

    @ViewChild('nameInput') nameInput: ElementRef;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    selectedModel: any;
    model: FeatureDto;

    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: FeatureServiceProxy,
        private _commonLookupService: CommonLookupServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.getDetail();       
    }

    getDetail() {

        this.model = new FeatureDto();
       

        this.loading = true;
        this._service.getDetail(this.selectedModel.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.model = result;
            });
    }


    initModel() {
        this.model = new FeatureDto();
        this.model.sortOrder = 0;
        this.isSubmitted = false;
        this.parentLocation = false;
    }

    private save(form): void {

        this.saving = true;
        this._service.update(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(this.model);
                this.close();
            });
    }

    close(): void {
        this.bsModalRef.hide();
    }

    onSubmit(form: NgForm) {
        this.isSubmitted = true;
        if (form.valid) {
            this.save(form);
        }
    }

}

