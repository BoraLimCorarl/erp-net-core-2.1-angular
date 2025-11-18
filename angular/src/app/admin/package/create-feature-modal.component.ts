import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';

import { FeatureServiceProxy, FeatureDto, CommonLookupServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BsModalRef } from 'ngx-bootstrap';


@Component({
    selector: 'createFeatureModal',
    templateUrl: './create-feature-modal.component.html',
})
export class CreateFeatureModalComponent extends AppComponentBase implements OnInit{

    @ViewChild('nameInput') nameInput: ElementRef;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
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
        this.initModel();
    }

    initModel() {
        this.model = new FeatureDto();
        this.model.sortOrder = 0;
        this.isSubmitted = false;
        this.parentLocation = false;
    }

    private save(form, bool: boolean): void {

        this.saving = true;
        this._service.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.modalSave.emit(this.model);
                if (bool) {
                    this.reset(form);
                } else {
                    this.close(form);
                }
            });
    }

    close(form: NgForm): void {       
        this.bsModalRef.hide();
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
        this.initModel();      
    }
    
}

