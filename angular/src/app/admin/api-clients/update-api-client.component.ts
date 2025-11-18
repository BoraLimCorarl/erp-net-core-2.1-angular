

import { BsModalRef } from 'ngx-bootstrap';
import { NgForm } from '@angular/forms';
import { Component, OnInit, Output, EventEmitter, Injector, Input } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { SignUpServiceProxy, CreateOrUpdateSignUpInput, ApiClientUpdateInput, ApiClientServiceProxy, ApiClientDto } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import * as _ from 'lodash';
@Component({
    selector: 'update-api-client',
    templateUrl: './update-api-client.component.html',
    styleUrls: ['./create-api-client.component.css']
})
export class UpdateApiClientComponent extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
  
    active: boolean = false;
    saving: boolean = false;
    isLoading: boolean;
    model = new ApiClientDto(); 
    modelEdit = new ApiClientUpdateInput();
    isValidPhoneNumber: boolean;
    @Input() Id : string;
    @Input() isDetail : boolean;
    applicationType: number | undefined; 
    tenantId: string | undefined;
    plaintSecret : string;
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

        this.model = new ApiClientDto();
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
        this._apiClientService.getDetail(this.Id).pipe(finalize(() => this.loading = false)).subscribe(x => {
            this.model = x;
            this.applicationType = x.applicationType;
            this.tenantId = x.tenantId ? String(x.tenantId) : undefined;
            this.plaintSecret = null;
        });
    }

    save(form: NgForm): void {
        this.saving = true;
        this.isLoading = true;
        if (form.invalid  || this.applicationType == undefined) {
            this.isLoading = false;
            return;
        }
       this.modelEdit.ownedByTenantId = Number(this.tenantId);
       this.modelEdit.applicationType = this.applicationType;
       this.modelEdit.id = this.model.id;
       this.modelEdit.allowedOrigin = this.model.allowedOrigin;
       this.modelEdit.name = this.model.name;
       this.modelEdit.plaintSecret = this.plaintSecret;
        this._apiClientService.update(this.modelEdit)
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
