import { Component, OnInit, Injector, Output, EventEmitter } from '@angular/core';
import { AppComponentBase } from '../../../../shared/common/app-component-base';
import { BsModalRef } from '../../../../../node_modules/ngx-bootstrap';
import { GetExchangeRateDto } from '../../../../shared/service-proxies/service-proxies';

@Component({
    selector: 'app-edit-exchange-rate-dialog',
    templateUrl: './edit-exchange-rate-dialog.component.html',
    styleUrls: ['./edit-exchange-rate-dialog.component.css']
})
export class EditExchangeRateDialogComponent extends AppComponentBase implements OnInit {

    @Output() onSave: EventEmitter<any> = new EventEmitter<any>();
    model: GetExchangeRateDto;
    selectedModel: GetExchangeRateDto;
    isSubmitted: boolean;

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
        this.model = new GetExchangeRateDto(this.selectedModel);
    }

    close() {
        this.bsModalRef.hide();
    }

    get displayExchangeRate(): string {
        return `${this.model.fromCurrencyCode}/${this.model.toCurrencyCode}`;
    }

    validateExchangeRate() : boolean {
        if (!this.model) {
            this.message.error(this.l("IsNotValid", this.l("ExchangeRate")));
            return true;
        }
        else if (!this.model.bid || this.model.bid <= 0) {
            this.message.error(this.l("IsRequired", this.l("Bid")));
            return true;
        }
        else if (!this.model.ask || this.model.ask <= 0) {
            this.message.error(this.l("IsRequired", this.l("Ask")));
            return true;
        }
        return false;
    }

    save() {
        this.isSubmitted = true;

        if (this.validateExchangeRate()) return;

        this.onSave.emit(this.model);
        this.close();
    }

}
