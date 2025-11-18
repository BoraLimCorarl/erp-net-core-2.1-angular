import {
    Component, Injector, Output, EventEmitter,
    ViewEncapsulation, ViewChild, ElementRef
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ModalDirective } from 'ngx-bootstrap';
import * as moment from 'moment';
import { PermissionLockDetailOutput } from '../../../../shared/service-proxies/service-proxies';


@Component({
    selector: 'confirm-password-popup',
    template: `
    <form novalidate autocomplete="off" class="form form-validation">
       <div bsModal #confirmPasswordPopupModal="bs-modal"
             class="modal fade"
             tabindex="-1"
             role="dialog"
             aria-hidden="true"
             [config]="{backdrop: 'static'}">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h4 class="header-modal-title">
                            <span>{{l("Password")}}</span>
                        </h4>
                        <button type="button" (click)="close()" class="close" data-dismiss="modal" aria-label="Close">
                            <span aria-hidden="true">×</span>
                        </button>
                    </div>
                    <div class="col-md-12">
                        <div class="margin-bottom-10">
                            {{l('PleaseEnterConfirmPassword')}}
                        </div>
                        <div class="margin-bottom-10">
                            <input type="text" class="form-control"
                                    placeholder="Password"
                                    id="ConfirmText" #inputBox
                                    [(ngModel)]="text" name="confirm"/>
                        </div>
                        <div class="alert alert-danger"[hidden]="isExpired == false">
                            {{errorMessage}}
                        </div>
                    </div>                    
                    <div class="form-actions modal-footer">
                        <button type="submit"
                                class="btn btn-primary"
                                [disabled]="!checkText()"
                                (click)="submit()">
                            {{l('Confirm')}}
                        </button>
                        <button type="submit"
                                class="btn btn-default"                              
                                (click)="close()">
                            {{l('Cancel')}}
                       </button>
                    </div>
                </div>
            </div>
        </div>
   </form>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class ConfirmPasswordPopupComponent extends AppComponentBase {
    @ViewChild("inputBox") _el: ElementRef;
    @ViewChild('confirmPasswordPopupModal') modal: ModalDirective;
    @Output() onSubmit: EventEmitter<any> = new EventEmitter<any>();
    text: string = "";
    confirmValue: any;
    isExpired : boolean = false;
    errorMessage: string = "";
    params: PermissionLockDetailOutput[];
   
    constructor(injector: Injector) {
        super(injector);
    }

    

    checkText(): boolean {
        this.errorMessage = "";
        let validate = false;
        if (this.params && this.params.length && this.text != '') {
           
            let check = this.params.find(s => s.permissionCode == this.text);
                
            if (check) {
                let generateTime = check.permissionCodeGenerateDate;
                let duration = moment().diff(generateTime, "hours");// - generateTime;
                if (duration > check.expiredDuration) {
                    this.errorMessage = this.l("PasswordExpired");
                    this.isExpired = true;
                }

                validate = true;
                this.confirmValue = check.id;
            }
        }
        return validate;
    }

    submit() {
        this.onSubmit.emit(this.confirmValue);
        this.close();
    }

    close(): void {
        this.modal.hide();
    }

    public show(params: any) {
        this.isExpired = false;
        this.errorMessage = "";
        this.params = params;
        this.text = "";
        this.confirmValue = undefined;
        this.modal.show();

    }

}

