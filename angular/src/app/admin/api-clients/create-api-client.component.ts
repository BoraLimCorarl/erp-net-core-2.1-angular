

import { BsModalRef } from 'ngx-bootstrap';
import { NgForm } from '@angular/forms';
import { Component, OnInit, Output, EventEmitter, Injector } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { SignUpServiceProxy, CreateOrUpdateSignUpInput, ApiClientServiceProxy, ApiClientInput } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import * as _ from 'lodash';
@Component({
    selector: 'create-api-client',
    templateUrl: './create-api-client.component.html',
    styleUrls: ['./create-api-client.component.css']
})
export class CreateApiClientComponent extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
  
    active: boolean = false;
    saving: boolean = false;
    isLoading: boolean;
    model = new ApiClientInput(); 
    applicationType: number | undefined; 
    tenantId: number | undefined;
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _apiClientService: ApiClientServiceProxy,
    ) {
        super(injector);
    }

    ngOnInit() {

        this.initVariable();

    }
    private initVariable() {

        this.model = new ApiClientInput();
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
        if (form.invalid || this.applicationType == undefined) {
            this.isLoading = false;
            return;
        }  
        this.model.ownedByTenantId = this.tenantId;  
        this._apiClientService.create(this.model)
            .pipe(finalize(() => this.saving = false))
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close(form);
                this.modalSave.emit(true);
            });
    }

    onStatusChange(event?: number) {     
        this.model.applicationType = event;
    }


}
