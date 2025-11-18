import { Component, OnInit, Injector, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import {
    TransferOrderServiceProxy, TransferOrderDetailOutput
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { finalize } from 'rxjs/operators';
@Component({
    selector: 'app-transfer-order-popup',
    templateUrl: './popup.component.html'
})
export class TransferOrderPopupComponent extends AppComponentBase implements OnInit {

    @ViewChild('transferOrderModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    model: TransferOrderDetailOutput;
    constructor(injector: Injector, private _transferOrderService: TransferOrderServiceProxy) {
        super(injector);
    }

    ngOnInit() {
        this.model = new TransferOrderDetailOutput();
    }
    show(id: string) {
        this.active = true;
        this.loading = true;
        this._transferOrderService.getDetail(id)
            .pipe(finalize(() => this.loading = false))
            .subscribe(x => {
                this.model = x;
            });
        this.modal.show();
    }

    onShown(): void {
        //@todo for init form
    }

    close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
    }


}
