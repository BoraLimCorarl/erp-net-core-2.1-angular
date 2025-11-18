import {
    Component, Injector, Output, EventEmitter,
    ViewEncapsulation, ViewChild, ElementRef
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { ModalDirective } from 'ngx-bootstrap';


@Component({
    selector: 'confirm-deativate-popup',
    template: `
    <form novalidate autocomplete="off" class="form form-validation">
       <div bsModal #confirmDeativatePopupModal="bs-modal"
             class="modal fade"
             tabindex="-1"
             role="dialog"
             aria-hidden="true"
             [config]="{backdrop: 'static'}">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h4 class="header-modal-title">
                            <span>{{l("Deactivate")}}</span>
                        </h4>
                        <button type="button" (click)="close()" class="close" data-dismiss="modal" aria-label="Close">
                            <span aria-hidden="true">×</span>
                        </button>
                    </div>
                    <div class="col-md-12">
                        <div class="margin-bottom-10">
                            {{l('PleaseEnterConfirmDeativate')}}
                        </div>
                        <div class="margin-bottom-10">
                            <input type="text" class="form-control"
                                    placeholder="Deactivate"
                                    id="ConfirmText" #inputBox
                                    [(ngModel)]="text" name="confirm"/>
                        </div>
                    </div>
                    <div class="form-actions modal-footer">
                        <button type="submit"
                                class="btn btn-primary"
                                [disabled]="checkText()"
                                (click)="submit()">
                            {{l('Confirm')}}
                        </button>
                    </div>
                </div>
            </div>
        </div>
   </form>
    `,
    encapsulation: ViewEncapsulation.None  // Enable dynamic HTML styles
})
export class ConfirmDeativatePopupComponent extends AppComponentBase {
    @ViewChild("inputBox") _el: ElementRef;
    @ViewChild('confirmDeativatePopupModal') modal: ModalDirective;
    @Output() onSubmit: EventEmitter<any> = new EventEmitter<any>();
    text: string = "";
    valid: boolean;
    paramsObj: any;
    constructor(injector: Injector) {
        super(injector);
    }

    checkText(): boolean {
        if (this.text.toLocaleLowerCase() == "deactivate") {
            return false;
        } else {
            return true;
        }
    }

    submit() {
        this.onSubmit.emit(this.paramsObj);
        this.close();
    }

    close(): void {
        this.modal.hide();
    }

    public show(params?: any) {
        this.paramsObj = params;
        this.text = "";
        this.modal.show();
        
    }
    
}

