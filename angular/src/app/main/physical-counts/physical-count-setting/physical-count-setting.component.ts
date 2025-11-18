import { Component, OnInit, Injector } from '@angular/core';
import { AppComponentBase } from '../../../../shared/common/app-component-base';
import { appModuleAnimation } from '../../../../shared/animations/routerTransition';
import { PhysicalCountServiceProxy, PhysicalCountSettingDto } from '../../../../shared/service-proxies/service-proxies';
import { Title } from '../../../../../node_modules/@angular/platform-browser';
import { finalize } from 'rxjs/operators';

@Component({
    selector: 'app-physical-count-setting',
    templateUrl: './physical-count-setting.component.html',
    styleUrls: ['./physical-count-setting.component.css'],
    animations: [appModuleAnimation()]
})
export class PhysicalCountSettingComponent extends AppComponentBase implements OnInit {

    loading: boolean;
    model: PhysicalCountSettingDto;

    constructor(injector: Injector,
        private _physicalCountService: PhysicalCountServiceProxy,
        private titleService: Title)
    {
        super(injector);
        this.titleService.setTitle(this.l("Setting") + this.corarlApp);
    }

    ngOnInit() {
        this.getSetting();
    }

    getSetting() {
        this.model = new PhysicalCountSettingDto();

        this.loading = true;

        this._physicalCountService.getSetting()
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                if (result) this.model = result;
            });

    }

    save() {
        this.loading = true;

        this._physicalCountService.changeSetting(this.model)
            .pipe(finalize(() => this.loading = false))
            .subscribe((result) => {
                this.notify.info(this.l('SavedSuccessfully'));
            });
    }

}
