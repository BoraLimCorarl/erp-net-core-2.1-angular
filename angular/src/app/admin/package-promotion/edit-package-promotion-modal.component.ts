import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';

import { PromotionServiceProxy, PromotionDto, CommonLookupServiceProxy } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BsModalRef } from 'ngx-bootstrap';


@Component({
    selector: 'editPackagePromotionModal',
    templateUrl: './edit-package-promotion-modal.component.html',
})
export class EditPackagePromotionModalComponent extends AppComponentBase implements OnInit {

    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    selectedModel: any;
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
        this.getDetail();       
    }

    getDetail() {

        this.model = new PromotionDto();
       

        this.loading = true;
        this._service.getDetail(this.selectedModel.id)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.model = result;
            });
    }


    initModel() {
        this.model = new PromotionDto();
        this.model.promotionType = 1;
        this.isSubmitted = false;
        this.parentLocation = false;
    }

    private save(form): void {

        if (this.model.promotionType != 1) this.model.discountRate = 0;
        if (this.model.promotionType != 2) {
            this.model.extraMonth = 0;
            this.model.isTrial = false;
        }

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

