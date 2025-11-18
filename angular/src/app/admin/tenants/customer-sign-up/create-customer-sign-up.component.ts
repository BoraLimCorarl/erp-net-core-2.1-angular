

import { BsModalRef } from 'ngx-bootstrap';
import { NgForm } from '@angular/forms';
import { Component, OnInit, Output, EventEmitter, Injector } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { SignUpServiceProxy, CreateOrUpdateSignUpInput } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import * as _ from 'lodash';
@Component({
    selector: 'create-customer-sign-up',
    templateUrl: './create-customer-sign-up.component.html',
    styleUrls: ['./create-customer-sign-up.component.css']
})
export class CreateCustomerSignUpComponent extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
  
    active: boolean = false;
    saving: boolean = false;
    isLoading: boolean;
    model = new CreateOrUpdateSignUpInput(); 
    isValidPhoneNumber: boolean;
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _signUpService: SignUpServiceProxy,
    ) {
        super(injector);
    }

    ngOnInit() {

        this.initVariable();

    }
    private initVariable() {

        this.model = new CreateOrUpdateSignUpInput();
        this.active = true;
      
    }

    close(form?: NgForm) {
        this.active = false;
        this.bsModalRef.hide();
        form.reset();

    }

    save(form: NgForm): void {
        this.saving = true;
        this.isLoading = true;
        if (form.invalid) {
            this.isLoading = false;
            return;
        }    
        this._signUpService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close(form);
                this.modalSave.emit(true);
            });
    }

    hasError($event) {
        //console.log($event);
       // this.phoneNumberError = $event;
    }

    getNumber($event) {
        //console.log($event);
       // this.phoneNumber = $event;
    }

    onCountryChange($event) {
        //console.log($event);
    }


    getTelephoneNumber($event, index: number) {
      //  this.model.contactPersons[index].phoneNumber = $event;
    }
    hasErrorInContactPhone($event) {
    //    this.phoneNumberErrorInContact = $event;
    }


}
