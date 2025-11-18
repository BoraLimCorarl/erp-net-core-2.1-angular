import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';

import { FeatureServiceProxy, FeatureDto, CommonLookupServiceProxy, FindFeatureInput } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BsModalRef } from 'ngx-bootstrap';


@Component({
    selector: 'selectFeatureModal',
    templateUrl: './select-feature-modal.component.html',
})
export class SelectFeatureModalComponent extends AppComponentBase implements OnInit{

    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();
    parentLocation: boolean = false;
    selectedFeatures: string[];
 
    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private _service: FeatureServiceProxy
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.primengTableHelper.defaultRecordsCountPerPage = 200;
        this.getFeatures();
    }

    get selectedModels(): any[] {
        return !this.primengTableHelper.records ? [] : this.primengTableHelper.records.filter(f => f['selected'] == true); 
    }

    private getFeatures() {

        let input = new FindFeatureInput();
        input.isActive = true;
        input.selectedFeatures = this.selectedFeatures;

        this.primengTableHelper.isLoading = true;
        this._service.find(input)
            .pipe(finalize(() => this.primengTableHelper.isLoading = false))
            .subscribe((result) => {
                this.primengTableHelper.records = result.items.map(m => {
                    if (this.selectedFeatures && this.selectedFeatures.length) {
                        m['selected'] = this.selectedFeatures.find(f => f == m.id) !== undefined;
                    }
                    else {
                        m['selected'] = m.isDefault;
                    }

                    return m;
                });

                this.primengTableHelper.totalRecordsCount = result.items.length;
            });
    }

    close(): void {       
        this.bsModalRef.hide();
    }

    select() {
        this.onSelect.emit(this.selectedModels);
        this.close();
    }

}

