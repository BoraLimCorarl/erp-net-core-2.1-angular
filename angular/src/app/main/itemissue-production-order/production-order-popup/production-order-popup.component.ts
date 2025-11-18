import { Component, OnInit, Injector, ElementRef, ViewChild, EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap';
import {
    ProductionDetailOutput, ProductionServiceProxy
} from '@shared/service-proxies/service-proxies';
import * as moment from 'moment';
import { finalize } from 'rxjs/operators';
@Component({
  selector: 'app-production-order-popup',
  templateUrl: './production-order-popup.component.html',
  styleUrls: ['./production-order-popup.component.css']
})
export class ProductionOrderPopupComponent extends AppComponentBase implements OnInit {

    @ViewChild('viewProductionOrderModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    active: boolean = false;
    saving: boolean = false;
    loading: boolean = false;
    model: ProductionDetailOutput;
    constructor(injector: Injector, private _productionOrderService: ProductionServiceProxy) {
        super(injector);
    }

    ngOnInit() {
        this.model = new ProductionDetailOutput(); 
  }
    show(id: string) {
        this.active = true;
        this.loading = true;
        this._productionOrderService.getDetail(id)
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
