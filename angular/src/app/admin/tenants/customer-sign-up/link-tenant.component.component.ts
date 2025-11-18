

import { BsModalRef } from 'ngx-bootstrap';
import { NgForm } from '@angular/forms';
import { Component, OnInit, Output, EventEmitter, Injector, Input } from '@angular/core';
import { GalleryComponentBase } from '@shared/common/app-component-base';
import { SignUpServiceProxy, CreateOrUpdateSignUpInput, LinkTenantInput } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import * as _ from 'lodash';
@Component({
    selector: 'app-link-tenant',
    templateUrl: './link-tenant.component.html'
})
export class LinkTenantComponent extends GalleryComponentBase implements OnInit {

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
  
    active: boolean = false;
    saving: boolean = false;
    isLoading: boolean;
    model = new LinkTenantInput();
    selectedModel: any;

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

        this.model = new LinkTenantInput();
        if (this.selectedModel) {
            this.model.tenantId = this.selectedModel.tenantId;
            this.model.id = this.selectedModel.id;
        }
       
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
      
        this.message.confirm(
            this.l('LinkTenantWarningMessage', this.selectedModel.signUpCode),
            isConfirmed => {
                if (isConfirmed) {
                    this._signUpService.linkTenant(this.model)
                        .pipe(finalize(() => { this.saving = false; this.isLoading = false; }))
                        .subscribe(() => {
                            this.notify.info(this.l('SavedSuccessfully'));
                            this.close(form);
                            this.modalSave.emit(true);
                        });
                }
            }
        );

    }

   


}
