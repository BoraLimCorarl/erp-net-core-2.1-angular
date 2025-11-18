import { Component, OnInit, Injector, Output, EventEmitter } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalRef } from '@node_modules/ngx-bootstrap';

@Component({
    selector: 'app-select-vendor-dialog',
    templateUrl: './select-vendor-dialog.component.html'
})
export class SelectVendorDialogComponent extends AppComponentBase implements OnInit {

    @Output() onSave: EventEmitter<any> = new EventEmitter<any>();
    model: any;
    selectedModel: any;
    isSubmitted: boolean;
    vendor: any;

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
        this.isSubmitted = false;
        if (this.selectedModel) this.model = this.selectedModel;
    }

    close() {
        this.bsModalRef.hide();
    }

    onVendorChange(v) {
        this.vendor = v;
        this.save();
    }

    save() {
        this.isSubmitted = true;

        if (!this.vendor) return;

        this.onSave.emit(this.vendor);
        this.close();
    }

}
