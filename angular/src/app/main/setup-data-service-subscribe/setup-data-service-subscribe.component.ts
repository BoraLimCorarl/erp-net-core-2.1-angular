import { Component, OnInit, Injector, Output, EventEmitter } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalRef, BsModalService } from '../../../../node_modules/ngx-bootstrap';
import { appModuleAnimation } from '../../../shared/animations/routerTransition';
import { ServicePaymentInfoComponent } from './service-payment-info/service-payment-info.component';
//import { UpgradePaymentInfoComponent } from './upgrade-payment-info/upgrade-payment-info.component';

@Component({
    selector: 'app-setup-data-service-subscribe',
    templateUrl: './setup-data-service-subscribe.component.html',
    styleUrls: ['./setup-data-service-subscribe.component.css'],
    animations: [appModuleAnimation()]
})
export class SetupDataServiceSubscribeComponent extends AppComponentBase implements OnInit {

    loading: boolean;
    features: any[];
    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>();

    isTrial: boolean;
    packageName: string;
    model: any;

    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private modalService: BsModalService,
    ) {
        super(injector);
    }

    ngOnInit() {
        this.getFeatures();
        this.isTrial = this.appSession.tenant.subscription.isTrail;
        this.packageName = this.appSession.tenant.edition.displayName;
        this.model = {};
    }

    getFeatures() {
        
    }

    close() {
        this.bsModalRef.hide();
    }


    subscribe() {

        if (!this.model || !this.model.serviceType) {
            this.message.error(this.l("PleaseSelect", this.l("Service")));
            return;
        }

        this.close();
        let modalRef = this.modalService.show(
            ServicePaymentInfoComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-md',
                initialState: {
                    price: 15,
                    model: this.model
                },
                ignoreBackdropClick: true,

            }
        );

        modalRef.content.onSelect.subscribe(result => {
            if (result) {

            }
        });
    }
}
