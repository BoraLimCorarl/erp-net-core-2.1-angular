import { Component, OnInit, Injector, Output, EventEmitter } from '@angular/core';
import { AppComponentBase } from '../../../../shared/common/app-component-base';
import { BsModalRef } from '../../../../../node_modules/ngx-bootstrap';
import { CreateDeliveryScheduleInput, CreateSaleOrderInput, DeliveryScheduleItemInput } from '../../../../shared/service-proxies/service-proxies';
import  * as moment from 'moment';

@Component({
    selector: 'app-create-delivery-schedule-dialog',
    templateUrl: './create-delivery-schedule-dialog.component.html',
    styleUrls: ['./create-delivery-schedule-dialog.component.css']
})
export class CreateDeliveryScheduleDialogComponent extends AppComponentBase implements OnInit {

    @Output() onSave: EventEmitter<any> = new EventEmitter<any>();
    saleOrder: CreateSaleOrderInput;
    model: CreateDeliveryScheduleInput;
    initialDate: Date;
    view: boolean;
    requireReference: boolean;
    isSubmitted: boolean;
   
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef
    ) {
        super(injector);
    }

    ngOnInit() {
        if (this.view) {
            this.initialDate = this.toLocalDate(this.model.initialDeliveryDate);
        }
        else {
            this.initModel();
        }
    }

    initModel() {
        this.model = new CreateDeliveryScheduleInput();
        this.model.items = [];

        if (this.saleOrder && this.saleOrder.saleOrderItems) {
            this.saleOrder.saleOrderItems.map(m => {

                if (m.qty > m['scheduleQty']) {
                    let item = new DeliveryScheduleItemInput();
                    item.itemId = m.itemId;
                    item.itemCode = m.item.itemCode;
                    item.itemName = m.item.itemName;
                    item.description = m.description;
                    item.saleOrderItemId = m.id;
                    item['remainQty'] = m.qty - m['scheduleQty'];
                    item.qty = item['remainQty'];

                    this.model.items.push(item);
                }
            });
        }
    }

    close() {
        this.bsModalRef.hide();
    }

    save() {

        this.model.initialDeliveryDate = moment(this.toUTCDate(this.initialDate));
        this.model.finalDeliveryDate = moment(this.toUTCDate(this.initialDate));

        this.onSave.emit(this.model);
        this.close();
    }

    get checkQty(): boolean {
        let find = this.model.items.find(f => f.qty > f['remainQty']);
        return find != undefined;
    }

    deleteItem(index) {
        this.model.items.splice(index, 1);
    }

}
