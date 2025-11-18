import { Component, ViewChild, Injector, Output, EventEmitter, ElementRef, OnInit, Input } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap';

import { LocationServiceProxy, CreateLocationInput, LocationUserItems } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { NgForm } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { BsModalRef, BsModalService } from 'ngx-bootstrap';
import { MessageConfirmComponent } from './message-confirm/message-confirm.component';

@Component({
    selector: 'createLocationModal',
    templateUrl: './create-location-modal.component.html',
    styleUrls: ['./locations.component.css']
})
export class CreateLocationModalComponent extends AppComponentBase implements OnInit {

    @ViewChild('nameInput') nameInput: ElementRef;
    @ViewChild('createModal') modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    parentLocation: boolean = false;
    active: boolean = false;
    saving: boolean = false;
    phoneNumberError: boolean = true;
    isSubmitted: boolean = false;
    model: CreateLocationInput;
    textPlaceholder: string = this.l("SelectParentLocation");
    userMember: any;
    userGroup: any;
    constructor(
        injector: Injector,
        private _locationService: LocationServiceProxy,
        private modalService: BsModalService
    ) {
        super(injector);
    }

    public ngOnInit() {
        this.model = new CreateLocationInput();
    }

    public selectedMember(params) {
        this.userMember = params;
        this.userGroup = params.value;
    }

    public show() {
        this.active = true;
        this.modal.show();
        this.model.member = 1;
        this.model.locationUserItems = [];
        this.userMember = null;
    }

    public addUserGroups() {
        if (this.userMember) {
            let checkExist = this.checkIfExist(this.model.locationUserItems, "userId", this.userMember.value);
            if (!checkExist.bool) {
                this.model.locationUserItems.push(new LocationUserItems({
                    id: null,
                    userId: this.userMember.value,
                    userName: this.userMember.label,
                }));
            }
        }
        this.userGroup = undefined;
        this.userMember = null;
    }

    public removeUserGroup(index: number) {
        this.model.locationUserItems.splice(index, 1);
    }

    public deleteAllUserGroups() {
        this.model.locationUserItems = [];
    }

    public onShown(): void {
        // $(this.nameInput.nativeElement).focus();
    }



    checkValidation(count : any) {
        let modalRef = this.modalService.show(
            MessageConfirmComponent,
            {
                keyboard: true,
                animated: true,
                class: 'modal-md modal-dialog-centered',
                initialState: {
                    headerTitle: this.l('MaximumLocationCount_Error_Detail_Header', count),
                    bodyTilte: this.l("MaximumLocationCount_Error_Detail_Body"),
                },
                ignoreBackdropClick: true,
            }
        );
    }

    private save(form, bool: boolean): void {
        this.saving = true;
        this.model.parentLocationId = this.model.locationParent ? this.model.parentLocationId : null;
        this._locationService.getMaxLocationCount()
            .pipe(finalize(() => this.saving = false))
            .subscribe((result) => {
                if (result.maxCount > 0 && result.maxCount <= result.maxCurrentCount) {
                    this.checkValidation(result.maxCount);
                }
                else {
                    this._locationService.create(this.model)
                        .pipe(finalize(() => this.saving = false))
                        .subscribe((result) => {
                            this.notify.info(this.l('SavedSuccessfully'));
                            this.modalSave.emit(null);
                            if (bool) {
                                this.reset(form);
                            } else {
                                this.close(form);
                            }
                        });
                }
            });


    }

    close(form: NgForm): void {
        this.active = false;
        this.modal.hide();
        this.reset(form);
    }

    onSubmit(form: NgForm, bool: boolean) {
        this.isSubmitted = true;
        if (form.valid) {
            this.save(form, bool);
        }
    }

    private reset(form: NgForm) {
        form.reset();
        this.model = new CreateLocationInput();
        this.isSubmitted = false;
        this.parentLocation = false;
        this.model.member = 1;
        this.model.locationUserItems = [];
        this.userMember = null;
    }

}

