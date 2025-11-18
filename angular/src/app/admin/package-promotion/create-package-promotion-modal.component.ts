import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';

import { PromotionServiceProxy, PromotionDto, CommonLookupServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BsModalRef } from 'ngx-bootstrap';


@Component({
    selector: 'createPackagePromotionModal',
    templateUrl: './create-package-promotion-modal.component.html',
})
export class CreatePackagePromotionModalComponent extends AppComponentBase implements OnInit{

    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: PromotionDto;

    typeList = [
        { label: this.l('Discount'), value: 1 },
        { label: this.l('FreeExtraMonth'), value: 2 }
    ];
    editions: any[];
    selectedEdition: any;

    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: PromotionServiceProxy,
        private _commonLookupService: CommonLookupServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.initModel();
    }

    initModel() {
        this.model = new PromotionDto();
        this.model.promotionType = 1;
        this.isSubmitted = false;
        this.parentLocation = false;
    }

    private save(form, bool: boolean): void {

        if (this.model.promotionType != 1) this.model.discountRate = 0;
        if (this.model.promotionType != 2) {
            this.model.extraMonth = 0;
            this.model.isTrial = false;
        }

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

