

import { BsModalRef } from 'ngx-bootstrap';
import { NgForm } from '@angular/forms';
import { Component, OnInit, Output, EventEmitter, Injector } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { SignUpServiceProxy, CreateOrUpdateSignUpInput, CreateOrUpdateReferallInput, ReferralServiceProxy } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import * as _ from 'lodash';
import * as moment from 'moment';
@Component({
    selector: 'update-referral',
    templateUrl: './update-referral.component.html',
    styleUrls: ['./create-referral.component.css']
})
export class UpdateReferralComponent extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
  
    active: boolean = false;
    saving: boolean = false;
    isLoading: boolean;
    model = new CreateOrUpdateReferallInput(); 
    isValidPhoneNumber: boolean;
    id :any;
    date : Date = null;
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _referratService: ReferralServiceProxy,
    ) {
        super(injector);
    }

    ngOnInit() {

        this.initVariable();

    }
    private initVariable() {

        this.model = new CreateOrUpdateReferallInput();
        this.active = true;
        this.getDetail();
      
    }

    close(form?: NgForm) {
        this.active = false;
        this.bsModalRef.hide();
        form.reset();

    }
    getDetail() {
        this.loading = true;
        this._referratService.getDetail(this.id).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;
            this.date = x.expirationDate != null ?  this.toLocalDate(x.expirationDate) : null;
        });
    }

    save(form: NgForm): void {
        this.saving = true;
        this.isLoading = true;
        this.model.expirationDate = this.date == null ? null : moment(this.toUTCDate(this.date));
        if (form.invalid) {
            this.isLoading = false;
            return;
        }    
        this._referratService.update(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close(form);
                this.modalSave.emit(true);
            });
    }

}
