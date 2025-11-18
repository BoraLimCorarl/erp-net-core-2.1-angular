

import { BsModalRef } from 'ngx-bootstrap';
import { NgForm } from '@angular/forms';
import { Component, OnInit, Output, EventEmitter, Injector } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { SignUpServiceProxy, CreateOrUpdateSignUpInput, CreateOrUpdateReferallInput, ReferralServiceProxy, ReferallDetailOutput } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import * as _ from 'lodash';
import * as moment from 'moment';
@Component({
    selector: 'view-referral',
    templateUrl: './view-referral.component.html',
    styleUrls: ['./create-referral.component.css']
})
export class ViewReferralComponent extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
  
    active: boolean = false;
    saving: boolean = false;
    isLoading: boolean;
    model = new CreateOrUpdateReferallInput(); 
    isValidPhoneNumber: boolean;
    id :any;
    date = new Date();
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

        this.model = new ReferallDetailOutput();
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
            this.date =  this.toLocalDate(x.expirationDate);
        });
    }

 

}
