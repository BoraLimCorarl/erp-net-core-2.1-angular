import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';

import { FeatureServiceProxy, PackageEditionDto, CommonLookupServiceProxy, SubscribableEditionComboboxItemDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BsModalRef } from 'ngx-bootstrap';


@Component({
    selector: 'selectEditionModal',
    templateUrl: './select-edition-modal.component.html',
})
export class SelectEditionModalComponent extends AppComponentBase implements OnInit{

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    parentLocation: boolean = false;

    editionList: SubscribableEditionComboboxItemDto[];
    selectedEdition: any;
    selectedEditions: any[];
 
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: FeatureServiceProxy,
        private _commonLookupService: CommonLookupServiceProxy,
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.primengTableHelper.defaultRecordsCountPerPage = 200;
        this.primengTableHelper.records = this.selectedEditions.length ? this.selectedEditions.map(e => e) : [];
        this.getEditions();
    }

    private getEditions() {

        this._commonLookupService.getEditionsForCombobox(false)
            .subscribe((result) => {
                this.editionList = result.items;
            });
    }

    addEdition() {

        if (!this.selectedEdition) return;

        let find = this.primengTableHelper.records.find(f => f.editionId == this.selectedEdition.value);
        if (find) {
            this.message.error(this.l('Duplicated', this.l('Edition')));
            return;
        }

        let edition = new PackageEditionDto();
        edition.editionId = this.selectedEdition.value;
        edition.editionName = this.selectedEdition.displayText;
        edition.sortOrder = this.primengTableHelper.records.length + 1;
        edition.annualPrice = 0;
        this.primengTableHelper.records.push(edition);
    }

    removeEdition(record) {
        this.primengTableHelper.records = this.primengTableHelper.records.filter(f => f.editionId != record.editionId);
    }

    clearEditons() {
        this.primengTableHelper.records = [];
    }


    close(): void {       
        this.bsModalRef.hide();
    }

    select() {
        this.onSelect.emit(this.primengTableHelper.records);
        this.close();
    }

}

