import { Component, OnInit, Injector, Output, EventEmitter } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { BsModalRef, BsModalService } from '../../../../node_modules/ngx-bootstrap';
import { appModuleAnimation } from '../../../shared/animations/routerTransition';
import { UpgradePaymentInfoComponent } from './upgrade-payment-info/upgrade-payment-info.component';
import * as moment from 'moment';
import { SubscriptionPaymentServiceProxy, PackageSubscriptionOutput, EditionPriceOutput, PackageFeatureDto } from '../../../shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-upgrade-package',
    templateUrl: './upgrade-package.component.html',
    styleUrls: ['./upgrade-package.component.css'],
    animations: [appModuleAnimation()]
})
export class UpgradePackageComponent extends AppComponentBase implements OnInit {

    loading: boolean;
    @Output() onSelect: EventEmitter<any[]> = new EventEmitter<any[]>(); 

    isTrial: boolean;
    isExpired: boolean;
    editionId: number; 
    selectedEdition: EditionPriceOutput; 
    package: PackageSubscriptionOutput;

    constructor(
        injector: Injector,
        private bsModalRef: BsModalRef,
        private modalService: BsModalService,
        private _subscriptionPaymentService: SubscriptionPaymentServiceProxy,
    ) {
        super(injector);
    }

    ngOnInit() {
        this.isTrial = this.appSession.tenant.subscription && this.appSession.tenant.subscription.isTrail;
        this.isExpired = this.appSession.tenant.subscription && this.appSession.tenant.subscription.isExp;
        this.editionId = this.appSession.tenant.edition.id;
        this.package = new PackageSubscriptionOutput();
        this.package.editions = [];
        this.package.features = [];
        this.package.editionFeatureValues = [];

        this.getPackagePrice();
    }

    getPackagePrice() {
        this.loading = true;

        this._subscriptionPaymentService.getPackageSubscriptionDetail()
            .pipe(finalize(() => this.loading = false))
            .subscribe(result => {
                this.package = result;
                this.selectedEdition = result.editions.find(s => s.editionId == this.editionId);
            },
            err => {
                this.loading = false;
            });
    }

    get hasExtraMonth() {
        return this.package && this.package.editions.find(f => f.upgradeExtraMonth > 0) != undefined;
    }

    getFeatureValue(f: PackageFeatureDto , e: EditionPriceOutput) {
        return this.package.editionFeatureValues.find(s => s.editionId == e.editionId && s.featureId == f.featureId)
    }

    close() {
        this.bsModalRef.hide();
    }


    select(p: EditionPriceOutput) {

        this.close();
        let modalRef = this.modalService.show(         
            UpgradePaymentInfoComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-md',
                initialState: {
                    edition: p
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
