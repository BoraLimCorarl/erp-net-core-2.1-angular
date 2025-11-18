import { Component, OnInit, Output, EventEmitter, Injector, ViewEncapsulation } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { Guid } from '@node_modules/guid-typescript';
import { CreateOrUpdateInvoiceItemInput } from '@shared/service-proxies/service-proxies';

@Component({
    selector: 'app-edit-invoice-subitems-popup',
    templateUrl: './edit-invoice-subitems-popup.component.html',
    styleUrls: ['./edit-invoice-subitems-popup.component.css'],
    encapsulation: ViewEncapsulation.None
})
export class EditInvoiceSubitemsPopupComponent extends AppComponentBase implements OnInit {

    selectedInvoiceItem: CreateOrUpdateInvoiceItemInput;
    itemList: CreateOrUpdateInvoiceItemInput[];
    subitemList: CreateOrUpdateInvoiceItemInput[];

    @Output() onSave: EventEmitter<CreateOrUpdateInvoiceItemInput[]> = new EventEmitter<CreateOrUpdateInvoiceItemInput[]>();

    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef
    ) {
        super(injector);
    }

    ngOnInit() {
        this.initModel();
    }

    initModel() {

        this.subitemList = !this.itemList || !this.selectedInvoiceItem ? [] :
            this.itemList.filter(s => s.parentId === this.selectedInvoiceItem.key).map(item => {
                let subitem = new CreateOrUpdateInvoiceItemInput();
                subitem.init(item);
                item['editKey'] = Guid.create().toString();
                subitem['editKey'] = item['editKey'];
                return subitem;
            });
    }

    close() {
        this.bsModalRef.hide();
    }

    save() {
        this.subitemList.map(sub => {
            let find = this.itemList.find(f => f['editKey'] === sub['editKey']);
            if (find) {
                find.lotId = sub.lotId;
                find.description = sub.description;
            }
        });

        this.onSave.emit(this.subitemList);
        this.close();
    }
}
