import { Component, OnInit, Output, EventEmitter, Injector, ViewEncapsulation } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from 'ngx-bootstrap';
import { Guid } from '@node_modules/guid-typescript';
import { ItemListDetailCustom } from '../bill-custom-model';

@Component({
    selector: 'app-edit-bill-subitems-popup',
    templateUrl: './edit-bill-subitems-popup.component.html',
    styleUrls: ['./edit-bill-subitems-popup.component.css'],
    encapsulation: ViewEncapsulation.None
})
export class EditBillSubitemsPopupComponent extends AppComponentBase implements OnInit {

    selectedBillItem: ItemListDetailCustom;
    itemList: ItemListDetailCustom[];
    subitemList: ItemListDetailCustom[];

    @Output() onSave: EventEmitter<ItemListDetailCustom[]> = new EventEmitter<ItemListDetailCustom[]>();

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
        this.subitemList = !this.itemList || !this.selectedBillItem ? [] :
            this.itemList.filter(s => s.parentId === this.selectedBillItem.key).map(item => {
                let subitem = new ItemListDetailCustom();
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
